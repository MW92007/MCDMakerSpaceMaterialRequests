from database import connect_db
from models.users import User

#used to find users based on email and find thier role
def get_user_by_email(email):
    with connect_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    au.user_id,
                    au.email,
                    au.password_hash,
                    au.is_active,
                    s.student_id,
                    st.staff_id,
                    st.staff_role
                FROM app_user AS au
                LEFT JOIN student AS s
                    ON s.user_id = au.user_id
                LEFT JOIN staff AS st
                    ON st.user_id = au.user_id
                WHERE LOWER(au.email) = LOWER(%s)
                """,
                (email,)
            )

            row = cur.fetchone()

        if row is None:
            return None

        (
            user_id, 
            email, 
            password_hash, 
            is_active, 
            student_id, 
            staff_id, 
            staff_role
         ) = row

        #determine permissions
        if student_id is not None and staff_id is not None:
            role = "conflict"
        elif student_id is not None:
            role = "student"
        elif staff_id is not None:
            role = staff_role
        else:
            role = "unassigned"

        return User(
            user_id=user_id,
            email=email,
            password_hash=password_hash,
            role=role,
            is_active=is_active
        )