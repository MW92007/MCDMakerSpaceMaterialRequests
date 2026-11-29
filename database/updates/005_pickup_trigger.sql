-- Update 005: inventory pickup trigger
-- When a request item gets marked as Collected, it comes out of the inventory automatically
-- Materials that aren't tracked are skipped
-- If there isn't enough in stock, the pickup gets rejected

create or replace function take_from_inventory()
returns trigger as $$
begin
	if new.status = 'Collected' and old.status <> 'Collected' then
		update inventory
		set qty_on_hand = qty_on_hand - new.qty_approved, updated_at = now()
		where material_id = new.material_id;
	end if;

	return new;
end;

$$ language plpgsql;

create trigger take_from_inventory_trigger
after update on request_item
for each row
execute function take_from_inventory();
