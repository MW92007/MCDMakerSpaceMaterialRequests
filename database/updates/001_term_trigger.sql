-- Auto fills term on new requests

create or replace function fill_term()
returns trigger as $$
begin
	if new.term_id is null then
		select term_id into new.term_id
		from term
		where new.submitted_at::date between start_date and end_date;
	end if;

	if new.term_id is null then
		raise exception 'No term for this date';
	end if;
	
	return new;
end;

$$ language plpgsql;

create trigger fill_term_trigger
before insert on request
for each row
execute function fill_term();

