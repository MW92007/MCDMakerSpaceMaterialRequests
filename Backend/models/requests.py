#creates a Request object and defines the different info stored within a request
class Request:
    def __init__(
            self,
            #temporary for testing remove once database is added
            request_id,
            student_id,
            purpose,
            course_code,
            submitted_at,
    ):
        #this will be auto assigned by database when connected
        #replace line below with self.request_id = None later
        self.request_id = request_id
        self.student_id = student_id
        self.purpose = purpose
        self.course_code = course_code
        self.submitted_at = submitted_at
        self.overall_status = "Submitted"

    #allows admin to change status of requests in the future 
    def update_status(self, new_status):
        self.overall_status = new_status

    #will send all requests to dictionary to easily send to databse (can be converted to json)
    def send_to_dict(self):
        return{
            "request_id": self.request_id,
            "student_id": self.student_id,
            "purpose": self.purpose,
            "overall_status": self.overall_status,
            "course_code": self.course_code,
            "submitted_at": self.submitted_at
        }
    
