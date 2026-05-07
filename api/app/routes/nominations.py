from flask import Blueprint, jsonify, request
from app.extensions import db
from app.models.nomination import Nomination, Vote
from app.models.group import GroupMember
from sqlalchemy.exc import IntegrityError

bp = Blueprint("nominations", __name__)


def _member_check(group_id, user_id):
    """Returns True if user is a member of the group."""
    return GroupMember.query.filter_by(
        group_id=group_id, user_id=user_id
    ).first() is not None


def _enrich(nominations, user_id):
    """Attach vote_count and user_voted to a list of Nomination objects."""
    result = []
    for nom in nominations:
        vote_count = Vote.query.filter_by(nomination_id=nom.id).count()
        user_voted = (
            Vote.query.filter_by(nomination_id=nom.id, user_id=user_id).first()
            is not None
        )
        result.append(nom.to_dict(vote_count=vote_count, user_voted=user_voted))
    return result


# ── GET /api/groups/<group_id>/nominations ──────────────────────────────────
@bp.route("/api/groups/<int:group_id>/nominations", methods=["GET"])
def get_nominations(group_id):
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id is required"}), 400

    if not _member_check(group_id, user_id):
        return jsonify({"error": "Not a member of this group"}), 403

    category = request.args.get("category")  # optional filter
    query = Nomination.query.filter_by(group_id=group_id)
    if category:
        query = query.filter_by(category=category)
    nominations = query.order_by(Nomination.created_at.desc()).all()

    return jsonify(_enrich(nominations, user_id))


# ── POST /api/groups/<group_id>/nominations ─────────────────────────────────
@bp.route("/api/groups/<int:group_id>/nominations", methods=["POST"])
def create_nomination(group_id):
    data = request.get_json()
    user_id = data.get("user_id")
    category = data.get("category")
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()

    if not user_id or not category or not title:
        return jsonify({"error": "user_id, category, and title are required"}), 400

    if category not in ("movie", "food"):
        return jsonify({"error": "category must be 'movie' or 'food'"}), 400

    if not _member_check(group_id, user_id):
        return jsonify({"error": "Not a member of this group"}), 403

    nom = Nomination(
        group_id=group_id,
        user_id=user_id,
        category=category,
        title=title,
        description=description or None,
    )
    db.session.add(nom)
    db.session.commit()

    return jsonify(nom.to_dict(vote_count=0, user_voted=False)), 201


# ── DELETE /api/nominations/<nomination_id> ─────────────────────────────────
@bp.route("/api/nominations/<int:nomination_id>", methods=["DELETE"])
def delete_nomination(nomination_id):
    user_id = request.args.get("user_id")
    nom = Nomination.query.get_or_404(nomination_id)

    if nom.user_id != user_id:
        return jsonify({"error": "Can only delete your own nominations"}), 403

    Vote.query.filter_by(nomination_id=nom.id).delete()
    db.session.delete(nom)
    db.session.commit()
    return jsonify({"message": "Deleted"}), 200


# ── POST /api/nominations/<nomination_id>/vote ──────────────────────────────
@bp.route("/api/nominations/<int:nomination_id>/vote", methods=["POST"])
def vote(nomination_id):
    data = request.get_json()
    user_id = data.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id is required"}), 400

    nom = Nomination.query.get_or_404(nomination_id)

    if not _member_check(nom.group_id, user_id):
        return jsonify({"error": "Not a member of this group"}), 403

    # toggle: if already voted, remove the vote
    existing = Vote.query.filter_by(
        nomination_id=nomination_id, user_id=user_id
    ).first()
    if existing:
        db.session.delete(existing)
        db.session.commit()
        vote_count = Vote.query.filter_by(nomination_id=nomination_id).count()
        return jsonify({"voted": False, "vote_count": vote_count}), 200

    try:
        v = Vote(nomination_id=nomination_id, user_id=user_id)
        db.session.add(v)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Already voted"}), 409

    vote_count = Vote.query.filter_by(nomination_id=nomination_id).count()
    return jsonify({"voted": True, "vote_count": vote_count}), 201


# ── GET /api/groups/<group_id>/nominations/winner ───────────────────────────
@bp.route("/api/groups/<int:group_id>/nominations/winner", methods=["GET"])
def get_winner(group_id):
    user_id = request.args.get("user_id")
    category = request.args.get("category")

    if not user_id:
        return jsonify({"error": "user_id is required"}), 400

    if not _member_check(group_id, user_id):
        return jsonify({"error": "Not a member of this group"}), 403

    query = Nomination.query.filter_by(group_id=group_id)
    if category:
        query = query.filter_by(category=category)
    nominations = query.all()

    if not nominations:
        return jsonify(None), 200

    def vote_count(nom):
        return Vote.query.filter_by(nomination_id=nom.id).count()

    winner = max(nominations, key=vote_count)
    wc = vote_count(winner)
    if wc == 0:
        return jsonify(None), 200

    return jsonify(winner.to_dict(vote_count=wc)), 200
