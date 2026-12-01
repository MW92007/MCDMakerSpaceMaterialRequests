from flask import Flask

#fixing website connectivity error
from flask_cors import CORS
from routes.requests import request_routes
from routes.auth import auth_routes

#allows for login and auth
import os
from dotenv import load_dotenv
from flask_login import LoginManager
from data.users import get_user_by_email

#configures flask
app = Flask(__name__)
load_dotenv()
app.config["SECRET_KEY"] = os.getenv("flask_secret_key")

login_manager = LoginManager()
login_manager.init_app(app)

#lets flask reload users over multiple requests and uses email to find role and acitve status
@login_manager.user_loader
def load_user(user_id):
    from database import connect_db

    with connect_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT email
                FROM app_user
                WHERE user_id = %s
                """,
                (user_id,)
            )
            row = cur.fetchone()

    if row is None:
        return None

    return get_user_by_email(row[0])

#fixing website connectivity
CORS(app, resources={
    r"/requests.*": {"origins": ["http://127.0.0.1:5501"]},
    r"/decision-reasons": {"origins": ["http://127.0.0.1:5501"]},
    r"/analytics/most-requested": {"origins": ["http://127.0.0.1:5501"]},
    r"/analytics/request-statistics": {"origins": ["http://127.0.0.1:5501"]},
    r"/analytics/inventory": {"origins": ["http://127.0.0.1:5501"]},
    r"/login": {"origins": ["http://127.0.0.1:5501"]},
    r"/logout": {"origins": ["http://127.0.0.1:5501"]},
    r"/verify-2fa": {"origins": ["http://127.0.0.1:5501"]},
    r"/2fa/.*": {"origins": ["http://127.0.0.1:5501"]},
    r"/my-requests": {"origins": ["http://127.0.0.1:5501"]}
}, supports_credentials=True)

app.register_blueprint(request_routes)
app.register_blueprint(auth_routes)

if __name__ == "__main__":
    app.run(debug=True)
    