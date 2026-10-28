-- Adds role to staff so the login knows if someone is a technician or other staff

alter table staff
add column staff_role varchar(20) not null default 'technician'
check (staff_role in ('technician', 'staff'));
