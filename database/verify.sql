-- Read-only checks for both a fresh database and an upgraded installation.
SELECT DATABASE() AS db, VERSION() AS db_version;
SHOW COLUMNS FROM timeforesporsel;
SHOW INDEX FROM timeforesporsel;
SELECT COUNT(*) AS totalt,
       COUNT(CASE WHEN radgiver_id IS NULL THEN 1 END) AS generelle,
       COUNT(CASE WHEN status NOT IN ('Ny', 'Under behandling', 'Fullført')
             OR versjon IS NULL OR versjon = '' THEN 1 END) AS avvik
FROM timeforesporsel;
