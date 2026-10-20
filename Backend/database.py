#to access database url
import os
#postgre driver to open connection
import psycopg
#function to read and create env variables
from dotenv import load_dotenv

load_dotenv()

#makes variable database_url be the connection string from env
database_url = os.getenv("database_url")

#connects to postgre 
def connect_db():
    return psycopg.connect(database_url)