# Database

We're using PostgreSQL hosted on Supabase so we can all use the same database and no one else has to install Postgres.

## Files

`schema.sql` - makes all the tables and adds starter data

`seed.sql` - makes fake users from the brief for testing purposes

`pageQueries.sql` - queries each page needs

`updates/` - changes to the database, run in order after schema.sql

I will run everything on Supabase and maintain it

## Connecting via Flask

I will send the connection string, don't put the string on Github because it contains the database password


1. Make a '.env' file in the project folder:

```
    database_url=the connection string I send
```

2. Add '.env' to the gitignore (I will do this no need to do this step)

3. Install this:

```
    pip install "psycopg[binary]" python-dotenv
```

4. Connect like this:
```python
    
import os
import psycopg
from dotenv import load_dotenv
    
load_dotenv()
conn = psycopg.connect(os.environ["DATABASE_URL"])
```

Don't use the Supabase Python Library pls it won't work with how I set it up

## Important

Free supabase projects pause their services if nobody touches them for a week, but that probably won't be and issue

## Local copy

If you wanna mess around with the database locally you need to install PostgreSQL on your laptop


## For Dehlia

This is a quick rundown of how everything in the database fits together, lmk if you have any questions or need anything changed

- **Signing up:** new users go into `app_user` (with the hashed password), then their student ID goes in `student`

- **Staff vs students:** anyone with a row in `staff` is a technician, everyone else is a student

- **Requests:** each request is a row in `request` and the material they want goes in `request_item`

- **Term:** `term_id` gets filled in automaticallt now, it can be left out

- **Statuses:** `Pending`, `Approved`, `Denied`, `Collected`, `Cancelled`. New requests auto start as Pending

- **Approving:** an approval fills in four columns on the item: `status` (`'Approved'`), `qty_approved` (how many they're getting), `decided_by` (which technician) and `decided_at` (when)

- **Denying:** the database needs a reason picked from `decision_reason` so the student knows why

- **IDs:** the database makes them automatically

- **Dropdowns:** the materials list is in `material` and denial reasons are in `decision_reason`

- **2FA** - `totp_secret` stores each user's authenticator secret, `totp_enabled` is off until they finish setup

- **Staff roles:** `staff_role` on `staff` is either `technician` or `staff` 

- **Test logins:** `technician@example.edu` and `test.student@example.edu`, passwords are both `makerspace123`

- **Inventory:** `inventory` has one row per tracked material. When something gets picked up, subtract it with `update inventory set qty_on_hand = qty_on_hand - %s, updated_at = now() where material_id = %s;` it will error if there isn't enough on hand 
