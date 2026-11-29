-- Seed data, fake users and all sample requests from the client's brief
-- People, materials, and outcomes are from client brief, dates, times, purposes made up by me
-- Run after schema.sql and everything in updates/

--2 test logins work so we can test the site, both passwords are makerspace123
-- technician@example.edu
-- test.student@example.edu


-- Fake logins
insert into app_user (email, password_hash, first_name, last_name) values
('technician@example.edu', 'scrypt:32768:8:1$dcrytEdfezwV6Brk$1b76cd9f32ed2fc1b5c7b5aa36fe95e683466ccc
4e2ec565e61b734875e51ff41f6fd489f82ce65a85d949eecea9c6cc265e7227cc6550278772f523133a9bee
', 'Makerspace', 'Technician'),
('test.student@example.edu', 'scrypt:32768:8:1$257FUhJvQ6SOzD0C$ba39785b5a742962a3499b8157e8550efc7774
4a11f3360b07eb4981b0256e008c1c4a16668c9b9574a59f6c0355f4ca85552e6a7c6484497cd833f25f9f29f8
', 'Test', 'Student'),
('aokafor@example.edu', 'fake-hash', 'A.', 'Okafor'),
('rlindqvist@example.edu', 'fake-hash', 'R', 'Lindqvist'),
('mcastellanos@example.edu', 'fake-hash', 'M.', 'Castellanos'),
('twhitfield@example.edu', 'fake-hash', 'T.', 'Whitfield'),
('sbhattacharya@example.edu', 'fake-hash', 'S.', 'Bhattacharya'),
('jmoreau@example.edu', 'fake-hash', 'J.', 'Moreau'),
('dferreira@example.edu', 'fake-hash', 'D.', 'Ferreira'),
('lnakamura@example.edu', 'fake-hash', 'L.', 'Nakamura'),
('kadeyemi@example.edu', 'fake-hash', 'K.', 'Adeyemi'),
('posei@example.edu', 'fake-hash', 'P.', 'Osei'),
('hvasquez@example.edu', 'fake-hash', 'H.', 'Vasquez');

-- Technician

insert into staff (user_id, staff_role)
values ((select user_id from app_user
where email = 'technician@example.edu'), 'technician');

-- Students
insert into student (student_id, user_id) values
('00000000000000000000', (select user_id from app_user where email = 'test.student@example.edu')),
('4100001', (select user_id from app_user where email = 'aokafor@example.edu')),
('4100002', (select user_id from app_user where email = 'rlindqvist@example.edu')),
('4100003', (select user_id from app_user where email = 'mcastellanos@example.edu')),
('4100004', (select user_id from app_user where email = 'twhitfield@example.edu')),
('4100005', (select user_id from app_user where email = 'sbhattacharya@example.edu')),
('4100006', (select user_id from app_user where email = 'jmoreau@example.edu')),
('4100007', (select user_id from app_user where email = 'dferreira@example.edu')),
('4100008', (select user_id from app_user where email = 'lnakamura@example.edu')),
('4100009', (select user_id from app_user where email = 'kadeyemi@example.edu')),
('4100010', (select user_id from app_user where email = 'posei@example.edu')),
('4100011', (select user_id from app_user where email = 'hvasquez@example.edu'));

-- 15 requests from the briefing

-- 1. Okafor, PLA Filament, picked up
insert into request (student_id, submitted_at, purpose)
values ('4100001', '2026-09-14 09:15', 'Capstone project');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100001'),
	(select material_id from material where material_name = 'PLA filament'), 1, 1, 'Collected', '2026-09-14 14:00', '2026-09-15 10:00');

-- 2 Lindqvist, 2 Plywood sheet, picked up
insert into request (student_id, submitted_at, purpose)
values ('4100002', '2026-09-14 13:40', 'Laser-cut enclosure');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100002'),
	(select material_id from material where material_name = 'Plywood sheet'), 2, 2, 'Collected', '2026-09-14 16:00', '2026-09-15 10:30');

-- 3, Castellanos, Asked for 2 resin only got 1
insert into request (student_id, submitted_at, purpose)
values ('4100003', '2026-09-15 10:05', 'First resin print');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, reason_id, decision_note, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100003'),
	(select material_id from material where material_name = 'Resin'), 2, 1, 'Collected',
	(select reason_id from decision_reason where reason_label = 'Quantity too large'), 'Too much for a first try, start with one', '2026-09-15 14:00', '2026-09-16 09:30');

-- 4, Whitfeild, vinyl stickers to sell, denied
insert into request (student_id, submitted_at, purpose)
values ('4100004', '2026-09-15 15:20', 'Stickers to sell');
insert into request_item (request_id, material_id, qty_requested, status, reason_id, decision_note, decided_at)
values ((select max(request_id) from request where student_id ='4100004'),
	(select material_id from material where material_name = 'Adhesive vinyl'), 5, 'Denied',
	(select reason_id from decision_reason where reason_label = 'Not course/academic use'), 'Selling stickers is not a course project', '2026-09-15 17:00');

-- 5 Bhattacharya, 1 PLA filament, picked up
insert into request (student_id, submitted_at, purpose)
values ('4100005', '2026-09-16 11:00', 'Parts for a robotics project');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100005'),
	(select material_id from material where material_name = 'PLA filament'), 1, 1, 'Collected', '2026-09-16 14:00', '2026-09-17 11:00');


-- 6 Moreau, 1 acrylic, picked up
insert into request (student_id, submitted_at, purpose)
values ('4100006', '2026-09-17 14:30', 'Display stand');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decision_note, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100006'),
	(select material_id from material where material_name = 'Acrylic sheet'), 1, 1, 'Collected', 'Supervised cut', '2026-09-17 16:00', '2026-09-18 13:00');

-- 7 Okafor, PLA filament for same project
insert into request (student_id, submitted_at, purpose)
values ('4100001', '2026-09-21 09:45', 'Capstone project (second spool)');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100001'),
	(select material_id from material where material_name = 'PLA filament'), 1, 1, 'Collected', '2026-09-21 13:00', '2026-09-22 09:00');

-- 8 Ferreira, PETG filament, picked up
insert into request (student_id, submitted_at, purpose)
values ('4100007', '2026-09-21 16:10', 'Load-bearing bracket');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100007'),
	(select material_id from material where material_name = 'PETG filament'), 1, 1, 'Collected', '2026-09-21 17:00', '2026-09-22 10:00');

-- 9 Nakamura, Plywood + fasteners in one request
insert into request (student_id, submitted_at, purpose)
values ('4100008', '2026-09-22 12:00', 'Bookshelf build');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100008'),
	(select material_id from material where material_name = 'Plywood sheet'), 1, 1, 'Collected', '2026-09-22 15:00', '2026-09-23 12:00');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at, collected_at)
values ((select max(request_id) from request where student_id = '4100008'),
	(select material_id from material where material_name = 'Fasteners'), 1, 1, 'Collected', '2026-09-22 15:00', '2026-09-23 12:00');

-- 10 Whitfeild, request resubmitted for real course project, approved but not picked up
insert into request (student_id, submitted_at, purpose, course_code, previous_request_id)
values ('4100004', '2026-09-23 10:30', 'Signage for a course project', 'ART 0110',
	(select request_id from request where student_id = '4100004' and purpose = 'Stickers to sell'));
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decision_note, decided_at)
values ((select max(request_id) from request where student_id = '4100004'),
	(select material_id from material where material_name = 'Adhesive vinyl'), 2, 2, 'Approved', 'Came back with a course project this time', '2026-09-23 14:00');

-- 11 Adeyemi, Resin, denied because it ran out
insert into request (student_id, submitted_at, purpose)
values ('4100009', '2026-09-24 13:15', 'Resin model for a class');
insert into request_item (request_id, material_id, qty_requested, status, reason_id, decision_note, decided_at)
values ((select max(request_id) from request where student_id = '4100009'),
	(select material_id from material where material_name = 'Resin'), 1, 'Denied',
	(select reason_id from decision_reason where reason_label = 'Out of stock'), 'We ran out, come back next week', '2026-09-24 16:00');

-- 12 Castellanos, 2 PLA filament, approved but not picked up
insert into request (student_id, submitted_at, purpose)
values ('4100003', '2026-09-25 09:30', 'Printed miniatures');
insert into request_item (request_id, material_id, qty_requested, qty_approved, status, decided_at)
values ((select max(request_id) from request where student_id = '4100003'),
	(select material_id from material where material_name = 'PLA filament'), 2, 2, 'Approved', '2026-09-25 13:00');

-- 13 Lindqvist, 2 Acrylic sheets, still pending 
insert into request (student_id, submitted_at, purpose)
values ('4100002', '2026-09-28 11:20', 'Laser-cut panels');
insert into request_item (request_id, material_id, qty_requested)
values ((select max(request_id) from request where student_id = '4100002'),
	(select material_id from material where material_name = 'Acrylic sheet'), 2);

-- 14 Osei, Wood glue, still pending
insert into request (student_id, submitted_at, purpose)
values ('4100010', '2026-09-28 15:00', 'Woodworking project');
insert into request_item (request_id, material_id, qty_requested)
values ((select max(request_id) from request where student_id = '4100010'),
	(select material_id from material where material_name = 'Wood glue'), 1);

-- 15 Vasquez, PLA filament, pending
insert into request (student_id, submitted_at, purpose)
values ('4100011', '2026-09-29 10:40', 'Prototype part');
insert into request_item (request_id, material_id, qty_requested)
values ((select max(request_id) from request where student_id = '4100011'),
	(select material_id from material where material_name = 'PLA filament'), 1);

-- Technician that made the decisions:
update request_item
set decided_by = (select staff_id from staff where user_id = 
(select user_id from app_user where email = 'technician@example.edu'))
where status <> 'Pending'
and request_id in (select request_id from request where student_id like '41000%');




