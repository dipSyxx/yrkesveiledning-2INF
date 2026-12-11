CREATE TABLE IF NOT EXISTS timeforesporsel (
    id INT NOT NULL AUTO_INCREMENT,
    navn VARCHAR(100) NOT NULL,
    epost VARCHAR(254) NOT NULL,
    kategori VARCHAR(40) NOT NULL,
    opprettet_tid DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    radgiver_id VARCHAR(64) NULL,
    melding VARCHAR(500) NULL,
    PRIMARY KEY (id),
    KEY timeforesporsel_radgiver_idx (radgiver_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
