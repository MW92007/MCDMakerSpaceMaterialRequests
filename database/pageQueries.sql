-- Page queries for the website
-- Every %s is where Flask plugs in a value

-- Request form: material dropdown

select material_id, material_name, unit_of_measure
from material 
where is_active = true 
order by material_name; 

-- Request form: current term

select term_name
from term 
where current_date between start_date and end_date; 

-- Student dashboard: student request

select r.request_id, m.material_name, ri.qty_requested, 
ri.qty_approved, ri.status, dr.reason_label
from request r 
join request_item ri on ri.request_id = r.request_id 
join material m on ri.material_id = m.material_id 
left join decision_reason dr on ri.reason_id = dr.reason_id 
where r.student_id = %s 
order by r.submitted_at desc;

-- Admin dashboard: pending requests, oldest first

select ri.request_item_id, r.student_id, m.material_name,
ri.qty_requested, r.purpose, r.submitted_at
from request_item ri
join request r on ri.request_id = r.request_id 
join material m on ri.material_id = m.material_id 
where ri.status = 'Pending'
order by r.submitted_at;


-- Admin dashboard: denial reasons dropdown

select reason_id, reason_label 
from decision_reason;

-- Inventory: What's in stock
SELECT m.material_name, i.qty_on_hand, m.unit_of_measure, i.updated_at
FROM inventory i
JOIN material m ON i.material_id = m.material_id
ORDER BY m.material_name;

-- Admin dashboard: semester report
-- One row per semester and the material that got requested
-- Cost is only what actually got picked up

SELECT t.term_name,
		m.material_name,
		count(*) AS times_requested,
		sum(ri.qty_requested) AS qty_requested,
		sum(CASE WHEN ri.status IN ('Approved', 'Collected') THEN ri.qty_approved ELSE 0 END) AS qty_approved,
		sum(CASE WHEN ri.status = 'Denied' THEN 1 ELSE 0 end) AS times_denied,
		sum(CASE WHEN ri.status = 'Collected' THEN ri.qty_approved ELSE 0 end) AS qty_given_out,
		sum(CASE WHEN ri.status = 'Collected' THEN ri.qty_approved * m.unit_cost ELSE 0 end) AS cost
FROM request_item ri
JOIN request r ON ri.request_id = r.request_id
JOIN term t ON r.term_id = t.term_id
JOIN material m ON ri.material_id = m.material_id
GROUP BY t.term_name, t.start_date, m.material_name
ORDER BY t.start_date, m.material_name;

-- Admin dashboard: total spent each semester

SELECT t.term_name, sum(ri.qty_approved * m.unit_cost) AS total_cost
FROM request_item ri
JOIN request r ON ri.request_id = r.request_id
JOIN term t ON r.term_id = t.term_id
JOIN material m ON ri.material_id = m.material_id
WHERE ri.status = 'Collected'
GROUP BY t.term_name, t.start_date
ORDER BY t.start_date;

-- Admin dashboard: buttons
-- Find the logged in technician's staff_id (for decided_by)
select staff_id from staff where user_id = %s;

-- Approve button (qty_approved can be less than they asked for, but not more)
-- %s order: qty_approved, staff_id, request_item_id
update request_item 
set status = 'Approved', qty_approved = %s, decided_by = %s, decided_at = now()
where request_item_id = %s and status = 'Pending';

-- Deny button (the database won't allow a denial without a reason)
-- %s order: reason_id, decision_note, staff_id, request_item_id
update request_item 
set status = 'Denied', reason_id = %s, decision_note = %s, decided_by = %s, decided_at = now()
where request_item_id = %s and status = 'Pending'; 

-- Picked up button (only works on approved items)
 -- %s: request_item_id 
update request_item 
set status = 'Collected', collected_at = now()
where request_item_id = %s and status = 'Approved';