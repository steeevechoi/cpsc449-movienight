from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from config import Config
from .extensions import db, migrate
import os
from app.models.nomination import Nomination, Vote
from app.routes.nominations import bp as nominations_bp 

                
def create_app(config_class=Config):
    load_dotenv()
    app = Flask(__name__)
    app.config.from_object(config_class)
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
    app.register_blueprint(nominations_bp)  
    CORS(app)
    

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)

    # Import models to ensure they are registered with SQLAlchemy
    # This is CRUCIAL for Flask-Migrate to detect models
    from app.models.user import User

    # Register blueprints
    from app.routes.groups import bp as groups_bp
    from app.routes.tech_stack import bp as tech_bp
    from app.routes.webhooks import bp as webhook_bp

    app.register_blueprint(groups_bp)
    app.register_blueprint(tech_bp)
    app.register_blueprint(webhook_bp)

    return app