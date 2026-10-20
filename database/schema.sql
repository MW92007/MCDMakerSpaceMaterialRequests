-- Makerspace Material Request database


create table app_user (
	user_id serial primary key, 
	email varchar(100) not null unique,
	password_hash varchar(255) not null, 
	first_name varchar(50) not null, 
	last_name varchar(50) not null, 
	is_active boolean not null default true
);


create table term (
	term_id serial primary key,
	term_name varchar(50) not null unique, 
	start_date date not null, 
	end_date date not null, 
	check (end_date > start_date)
);

create table material (
	material_id serial primary key,
	material_name varchar(50) not null unique, 
	unit_of_measure varchar(20) not null,
	typical_use varchar(255), 
	unit_cost numeric (8,2) not null check (unit_cost >= 0),
	requires_supervision boolean not null default false,
	is_tracked boolean not null default true,
	is_active boolean not null default true
);

create table decision_reason (
	reason_id serial primary key, 
	reason_label varchar(50) not null unique, 
	description varchar(255)
);

create table student (
	student_id varchar(20) primary key, 
	user_id integer not null unique references app_user(user_id)
);

create table staff (
	staff_id serial primary key, 
	user_id integer not null unique references app_user(user_id)
);

create table request (
	request_id serial primary key, 
	student_id varchar(20) not null references student(student_id),
	term_id integer not null references term(term_id),
	submitted_at timestamptz not null default current_timestamp,
	purpose varchar(500) not null,
	course_code varchar(20), 
	date_needed date, 
	previous_request_id integer references request(request_id) -- In case a request needs resubmitted
);

create table request_item (
	request_item_id serial primary key, 
	request_id integer not null references request(request_id), 
	material_id integer not null references material(material_id), 
	qty_requested integer not null check (qty_requested > 0),
	qty_approved integer check (qty_approved > 0  and qty_approved <= qty_requested),
	status varchar(20) not null default 'Pending' check (status in ('Pending', 'Approved', 'Denied', 'Collected', 'Cancelled')),
	reason_id integer references decision_reason(reason_id),
	decision_note text,
	decided_by integer references staff(staff_id),
	decided_at timestamptz,
	collected_at timestamptz,
	unique (request_id, material_id),
	check (status <> 'Denied' or reason_id is not null) -- Denials need a reason duh
);

-- Starter data for the website

insert into term (term_name, start_date, end_date) values
('Fall 2026', '2026-08-24', '2026-12-11'),
('Spring 2027', '2027-01-11', '2027-04-30');

insert into material (material_name, unit_of_measure, typical_use, unit_cost, requires_supervision, is_tracked) values
('PLA filament', 'spool', '3D printing', 20.00, false, true),
('PETG filament', 'spool', '3D printing where strength matters', 24.00, false, true),
('Resin', 'bottle', 'Resin printer', 40.00, false, true),
('Plywood sheet', 'sheet', 'Laser cutting and construction', 15.00, false, true),
('Acrylic sheet', 'sheet', 'Laser cutting', 12.00, true, true),
('Adhesive vinyl', 'yard', 'Vinyl cutter, stickers', 1.50, false, true),
('Fasteners', 'box', 'Screws, bolts, nuts', 10.00, false, false),
('Wood glue', 'bottle', 'General', 6.00, false, true);

insert into decision_reason (reason_label, description) values
('Out of stock', 'Not enough on hand right now'),
('Quantity too large', 'More than the project needs'),
('Not course/academic use', 'Materials are for course projects'),
('Wrong material for the job', 'Another material would work better'),
('Needs supervision first', 'Get a supervisor to help with this project'),
('Other', 'See the technician note');
