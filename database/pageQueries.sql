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
select m.material_name, i.qty_on_hand, m.unit_of_measure, i.updated_at
from inventory i
join material m on i.material_id = m.material_id
order by m.material_name;

-- Admin dashboard: semester report
-- One row per semester and the material that got requested
-- cost is only what actually got picked up

select t.term_name,
	m.material_name,
	count(*) as times_requested,
	sum(ri.qty_requested) as qty_requested,
	sum(case when ri.status in ('Approved', 'Collected') then ri.qty_approved else 0 end) as qty_approved,
	sum(case when ri.status = 'Denied' then 1 else 0 end) as times_denied,
	sum(case when ri.status = 'Collected' then ri.qty_approved else 0 end) as qty_given_out,
	sum(case when ri.status = 'Collected' then ri.qty_approved * m.unit_cost else 0 end) as cost
from request_item ri
join request r on ri.request_id = r.request_id 
join term t on r.term_id = t.term_id 
join material m on ri.material_id = m.material_id
group by t.term_name, t.start_date, m.material_name 
order by t.start_date, m.material_name;

-- Admin dashboard: total spent each semester

select t.term_name, sum(ri.qty_approved * m.unit_cost) as total_cost
from request_item ri
join request r on ri.request_id = r.request_id
join term t on r.term_id = t.term_id 
join material m on ri.material_id = m.material_id 
where ri.status = 'Collected'
group by t.term_name, t.start_date 
order by t.start_date;


