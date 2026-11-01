-- Update 4: Inventory
-- Keeps track of how much of each material is on the shelf
-- Only materials with is_tracked = true get a row

create table inventory (
	material_id integer primary key references material(material_id),
	qty_on_hand integer not null default 0 check (qty_on_hand >= 0),
	updated_at timestamptz not null default current_timestamp
);

-- Starting stock (made up numbers)
-- Resin at 0 because it ran out in the client brief

insert into inventory (material_id, qty_on_hand) values
((select material_id from material where material_name = 'PLA filament'), 7),
((select material_id from material where material_name = 'PETG filament'), 3),
((select material_id from material where material_name = 'Resin'), 0),
((select material_id from material where material_name = 'Plywood sheet'), 3),
((select material_id from material where material_name = 'Acrylic sheet'), 3),
((select material_id from material where material_name = 'Adhesive vinyl'), 25),
((select material_id from material where material_name = 'Wood glue'), 3);

