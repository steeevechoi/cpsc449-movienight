from flask import Blueprint, jsonify, request
from app.extensions import db
from app.models.group import Group, GroupMember, generate_code

bp = Blueprint('groups', __name__)


@bp.route('/api/groups', methods=['GET'])
def get_groups():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({"error": "user_id is required"}), 400

    memberships = GroupMember.query.filter_by(user_id=user_id).all()
    group_ids = [m.group_id for m in memberships]
    groups = Group.query.filter(Group.id.in_(group_ids)).all()

    result = []
    for group in groups:
        member_count = GroupMember.query.filter_by(group_id=group.id).count()
        data = group.to_dict()
        data["member_count"] = member_count
        result.append(data)

    return jsonify(result)


@bp.route('/api/groups/create', methods=['POST'])
def create_group():
    data = request.get_json()
    name = data.get('name')
    user_id = data.get('user_id')

    if not name or not user_id:
        return jsonify({"error": "name and user_id are required"}), 400

    code = generate_code()
    while Group.query.filter_by(code=code).first():
        code = generate_code()

    group = Group(name=name, code=code)
    db.session.add(group)
    db.session.flush()

    member = GroupMember(group_id=group.id, user_id=user_id)
    db.session.add(member)
    db.session.commit()

    result = group.to_dict()
    result["member_count"] = 1
    return jsonify(result), 201


@bp.route('/api/groups/join', methods=['POST'])
def join_group():
    data = request.get_json()
    code = data.get('code')
    user_id = data.get('user_id')

    if not code or not user_id:
        return jsonify({"error": "code and user_id are required"}), 400

    group = Group.query.filter_by(code=code.upper()).first()
    if not group:
        return jsonify({"error": "Group not found"}), 404

    existing = GroupMember.query.filter_by(
        group_id=group.id,
        user_id=user_id
    ).first()
    if existing:
        return jsonify({"error": "Already a member of this group"}), 409

    member = GroupMember(group_id=group.id, user_id=user_id)
    db.session.add(member)
    db.session.commit()

    result = group.to_dict()
    result["member_count"] = GroupMember.query.filter_by(group_id=group.id).count()
    return jsonify(result), 200


@bp.route('/api/groups/<int:group_id>/leave', methods=['DELETE'])
def leave_group(group_id):
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({"error": "user_id is required"}), 400

    membership = GroupMember.query.filter_by(
        group_id=group_id,
        user_id=user_id
    ).first()

    if not membership:
        return jsonify({"error": "You are not a member of this group"}), 404

    db.session.delete(membership)
    db.session.commit()
    return jsonify({"message": "Left group successfully"}), 200

@bp.route('/api/debug/nominations', methods=['GET'])
def debug_nominations():
    from app.models.nomination import Nomination
    noms = Nomination.query.all()
    return jsonify([n.to_dict() for n in noms])