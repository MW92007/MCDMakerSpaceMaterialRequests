from database import connect_db

#save requests adn their items
def add_request(request_data):
    with connect_db() as conn:
        with conn.cursor() as cursor:

            #find current term
            cursor.execute("""
                select term_id
                from term
                where term_name = %s;
            """, (request_data["term"],))
            term = cursor.fetchone()

            if term is None:
                raise ValueError("Selected term not found")

            term_id = term[0]

            #find material
            cursor.execute("""
                select material_id
                from material
                where material_name = %s and is_active = true;
            """, (request_data["material_name"],))
            material = cursor.fetchone()

            if material is None:
                raise ValueError("Material not found or inactive")

            material_id = material [0]

            #create request
            cursor.execute("""
                insert into request
                    (student_id, term_id, purpose, course_code, date_needed)
                values (%s, %s, %s, %s, %s)
                returning request_id, submitted_at;
            """, (
                request_data["student_id"],
                term_id,
                request_data["purpose"],
                request_data.get("course_code"),
                request_data.get("date_needed") or None
            ))

            request_id, submitted_at = cursor.fetchone()

            # add the material to  request
            cursor.execute("""
                insert into request_item
                    (request_id, material_id, qty_requested)
                values (%s, %s, %s)
                returning request_item_id, status;
            """, (
                request_id,
                material_id,
                request_data["qty_requested"]
            ))

            item_id, status = cursor.fetchone()

        # this commits on completion
        return {
            "request_id": request_id,
            "request_item_id": item_id,
            "student_id": request_data["student_id"],
            "term_id": term_id,
            "purpose": request_data["purpose"],
            "course_code": request_data.get("course_code"),
            "material_name": request_data["material_name"],
            "qty_requested": request_data["qty_requested"],
            "date_needed": request_data.get("date_needed") or None,
            "submitted_at": submitted_at.isoformat(),
            "overall_status": status
        }


#retrieve all requests from database
def get_requests():
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                select
                    r.request_id,
                    ri.request_item_id,
                    r.student_id,
                    t.term_name,
                    r.purpose,
                    r.course_code,
                    r.date_needed,
                    r.submitted_at,
                    m.material_name,
                    m.unit_of_measure,
                    ri.qty_requested,
                    ri.status
                from request as r
                join request_item as ri
                    on r.request_id = ri.request_id
                join term as t
                    on r.term_id = t.term_id
                join material as m
                    on ri.material_id = m.material_id
                order by r.submitted_at desc;
            """)

            rows = cursor.fetchall()

            columns = [column.name for column in cursor.description]

            return [
                {
                    **dict(zip(columns, row)),
                    "submitted_at": row[7].isoformat()
                }
                for row in rows
            ]

#gets requests for only one student
def get_requests_by_student(student_id):
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                select
                    r.request_id,
                    r.student_id,
                    t.term_name,
                    r.purpose,
                    r.course_code,
                    r.date_needed,
                    r.submitted_at,
                    m.material_name,
                    m.unit_of_measure,
                    ri.qty_requested,
                    ri.status
                from request as r
                join request_item as ri
                    on r.request_id = ri.request_id
                join term as t
                    on r.term_id = t.term_id
                join material as m
                    on ri.material_id = m.material_id
                where r.student_id = %s
                order by r.submitted_at desc;
            """, (student_id,))

            rows = cursor.fetchall()
            columns = [column.name for column in cursor.description]

            return [
                {
                    **dict(zip(columns, row)),
                    "submitted_at": row[6].isoformat()
                }
                for row in rows
            ]

#finds student record that matches logged in user
def get_student_id_by_user_id(user_id):
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT student_id
                FROM student
                WHERE user_id = %s;
            """, (user_id,))

            row = cursor.fetchone()

            return row[0] if row else None

        
#approve a pending request
def approve_request(request_item_id, user_id):
    with connect_db() as conn:
        with conn.cursor() as cursor:

            #find the technician's staff ID
            cursor.execute("""
                select staff_id
                from staff
                where user_id = %s;
            """, (user_id,))

            staff = cursor.fetchone()

            if staff is None:
                raise ValueError("Technician record not found")

            staff_id = staff[0]

            #find and lock the request item
            cursor.execute("""
                select status, qty_requested
                from request_item
                where request_item_id = %s
                for update;
            """, (request_item_id,))

            item = cursor.fetchone()

            if item is None:
                raise ValueError("Request not found")

            if item[0] != "Pending":
                raise ValueError("This request has already been decided")

            #approve the full requested quantity
            cursor.execute("""
                update request_item
                set status = 'Approved',
                    qty_approved = %s,
                    decided_by = %s,
                    decided_at = current_timestamp
                where request_item_id = %s;
            """, (item[1], staff_id, request_item_id))

            return {"message": "Request approved successfully."}

#deny a pending request
def deny_request(request_item_id, user_id, reason_id, decision_note=None):
    with connect_db() as conn:
        with conn.cursor() as cursor:

            #find the technician's staff ID
            cursor.execute("""
                select staff_id
                from staff
                where user_id = %s;
            """, (user_id,))

            staff = cursor.fetchone()

            if staff is None:
                raise ValueError("Technician record not found")

            staff_id = staff[0]

            #check that the denial reason exists
            cursor.execute("""
                select reason_id
                from decision_reason
                where reason_id = %s;
            """, (reason_id,))

            reason = cursor.fetchone()

            if reason is None:
                raise ValueError("Invalid denial reason")

            #find and lock the request item
            cursor.execute("""
                select status
                from request_item
                where request_item_id = %s
                for update;
            """, (request_item_id,))

            item = cursor.fetchone()

            if item is None:
                raise ValueError("Request not found")

            if item[0] != "Pending":
                raise ValueError("This request has already been decided")

            #deny the request
            cursor.execute("""
                update request_item
                set status = 'Denied',
                    reason_id = %s,
                    decision_note = %s,
                    decided_by = %s,
                    decided_at = current_timestamp
                where request_item_id = %s;
            """, (reason_id, decision_note, staff_id, request_item_id))

            return {"message": "Request denied successfully."}

#retrieve available denial reasons
def get_decision_reasons():
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                select reason_id, reason_label
                from decision_reason
                order by reason_id;
            """)

            rows = cursor.fetchall()

            return [
                {
                    "reason_id": row[0],
                    "reason_label": row[1]
                }
                for row in rows
            ]
#retrieve most requested materials by total quantity
def get_most_requested_materials():
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                select
                    m.material_name,
                    sum(ri.qty_requested) as total_requested
                from request_item as ri
                join material as m
                    on ri.material_id = m.material_id
                group by m.material_id, m.material_name
                order by total_requested desc
                limit 5;
            """)

            rows = cursor.fetchall()

            return [
                {
                    "material_name": row[0],
                    "total_requested": row[1]
                }
                for row in rows
            ]
#retrieve request statistics for analytics
def get_request_statistics():
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                select
                    (select count(*) from request) as total_requests,
                    (select count(*) from request_item where status = 'Approved') as approved_count,
                    (select count(*) from request_item where status = 'Denied') as denied_count;
            """)

            row = cursor.fetchone()

            return {
                "total_requests": row[0],
                "approved_count": row[1],
                "denied_count": row[2]
            }

#retrieve current inventory quantities for analytics
def get_inventory_analytics():
    with connect_db() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                select
                    m.material_name,
                    i.qty_on_hand
                from inventory as i
                join material as m
                    on i.material_id = m.material_id
                order by m.material_name;
            """)

            rows = cursor.fetchall()

            return [
                {
                    "material_name": row[0],
                    "qty_on_hand": row[1]
                }
                for row in rows
            ]