ALTER TABLE timeforesporsel
    ADD COLUMN IF NOT EXISTS radgiver_id VARCHAR(64) NULL,
    ADD COLUMN IF NOT EXISTS melding VARCHAR(500) NULL,
    ADD INDEX IF NOT EXISTS timeforesporsel_radgiver_idx (radgiver_id, id);
