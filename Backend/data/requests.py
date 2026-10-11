#this is a fill in data storage until databse is connected

#list for temporary storage
requests = []

#function to add new requests to storage
def add_request(request):
    requests.append(request)

#function to return all stored requests
def get_requests():
    return requests
