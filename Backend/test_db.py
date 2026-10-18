from database import connect_db

try:
    with connect_db() as con:
        with con.cursor() as cursor:
            cursor.execute("select version();")
            result = cursor.fetchone()
            print("database connected")
            print(result[0])

except Exception as error:
    print("database connection failed")
    print(error)