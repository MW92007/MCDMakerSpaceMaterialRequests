from flask import Flask

#import request routes
from routes.requests import request_routes

#creates flask app
app = Flask(__name__)

#connect routes to app
app.register_blueprint(request_routes)

#check if running file directly. if so start
if __name__ == "__main__":
    app.run(debug=True)
    
