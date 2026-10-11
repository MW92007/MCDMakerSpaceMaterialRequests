#creates a Request object and defines the different info stored within a request
class Request:
    def __init__(
            self,
            #temporary for testing-remove once database is added
            student_id,
            term,
            purpose,
            course_code,
            material_name,
            unit_of_measure,
            qty_requested,
            date_needed,
            submitted_at,
            request_id=None,
    ):
        #this will be auto assigned by database when connected
        self.request_id = request_id

        #student id will all be the same for testing before login is finished
        self.student_id = student_id

        #all material request info
        self.term = term
        self.purpose = purpose
        self.course_code = course_code
        self.material_name = material_name
        self.unit_of_measure = unit_of_measure
        self.qty_requested = qty_requested
        self.date_needed = date_needed

        #tracking information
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
            "term": self.term,
            "purpose": self.purpose,
            "course_code": self.course_code,
            "material_name": self.material_name,
            "unit_of_measure": self.unit_of_measure,
            "qty_requested": self.qty_requested,
            "date_needed": self.date_needed,
            "submitted_at": self.submitted_at,
            "overall_status": self.overall_status
        }
            
            