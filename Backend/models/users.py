#creates a user object that will be used for login and auth
#just a desc of user -> not used for storing or validating login yet
class User:
    def __init__(
            self, 
            user_id, 
            username,
            password, 
            role
    ):
        self.user_id = user_id
        self.username = username
        self.password = password
        self.role = role

    #store login info as a dictionary for flask
    def to_dict(self):
        return {
            "user_id": self.user_id,
            "username": self.username,
            "password": self.password,
            "role": self.role
        }