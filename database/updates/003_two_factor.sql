-- Adds two factor auth to login
-- totp_secret is the code from the auth app, empty until they set up 2FA
-- totp_enabled is off by default, 2FA can't be turned on without a secret

alter table app_user 
add column totp_secret varchar(64),
add column totp_enabled boolean not null default false,
add check (totp_enabled = false or totp_secret is not null);