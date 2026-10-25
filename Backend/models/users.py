from flask_login import UserMixin

#usermixin needed for flask login
class User(UserMixin):
    #creates user info
    #password hash stores hashed password for security
    def __init__(self, user_id, email, password_hash, role, is_active=True):
        self.user_id = user_id
        self.email = email
        self.password_hash = password_hash
        #roles can be student, technician, or staff
        self.role = role
        self._is_active = is_active

    #used by flasklogin to id user across different login requests
    def get_id(self):
        return str(self.user_id)

    @property
    def is_active(self):
        return self._is_active
    
    #store login info as a dictionary for flask
    def to_dict(self):
        return {
            "user_id": self.user_id,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active
        }
