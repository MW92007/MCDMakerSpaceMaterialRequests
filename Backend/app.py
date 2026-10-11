from flask import Flask
#fixing website connectivity error
from flask_cors import CORS
from routes.requests import request_routes
from routes.auth import auth_routes

app = Flask(__name__)

CORS(app, resources={
    r"/requests": {"origins": ["http://127.0.0.1:5501"]},
    r"/login": {"origins": ["http://127.0.0.1:5501"]}
})

app.register_blueprint(request_routes)
app.register_blueprint(auth_routes)

if __name__ == "__main__":
    app.run(debug=True)
    