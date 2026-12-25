-- What is being celebrated. Events created before this column existed were
-- all birthdays, hence the default for current rows.
-- Allowed values are validated by the API (see EVENT_TYPES in @calendary/shared):
-- a CHECK here would force rebuilding the table every time a type is added.

ALTER TABLE events ADD COLUMN type TEXT NOT NULL DEFAULT 'birthday';
