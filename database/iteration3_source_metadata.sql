-- Iteration 3: source metadata. Adds updated_at, and fills authors, publication dates and update dates exactly as shown on each source page (checked 7 Dec 2026). Nothing guessed.
-- Apply once to the existing database; safe to rerun. Only fills fields that are still empty; does not delete any rows.
SET @has_col = (SELECT COUNT(*) FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'sources' AND COLUMN_NAME = 'updated_at');
SET @ddl = IF(@has_col = 0,
  'ALTER TABLE sources ADD COLUMN updated_at DATE NULL AFTER published_at',
  'SELECT ''updated_at already exists''');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

START TRANSACTION;
UPDATE sources SET published_at = '2016-12-05' WHERE source_id = 'src_01a' AND published_at IS NULL;
UPDATE sources SET author = 'Michael Rozzen' WHERE source_id = 'src_05b' AND author IS NULL;
UPDATE sources SET published_at = '2023-11-28' WHERE source_id = 'src_05b' AND published_at IS NULL;
UPDATE sources SET author = 'Susan Greaney' WHERE source_id = 'src_09b' AND author IS NULL;
UPDATE sources SET author = 'Matt Soniak' WHERE source_id = 'src_19b' AND author IS NULL;
UPDATE sources SET published_at = '2013-06-06' WHERE source_id = 'src_19b' AND published_at IS NULL;
UPDATE sources SET author = 'Agence France-Presse' WHERE source_id = 'src_24b' AND author IS NULL;
UPDATE sources SET author = 'Dana Ford' WHERE source_id = 'src_25b' AND author IS NULL;
UPDATE sources SET published_at = '2020-12-17' WHERE source_id = 'src_25b' AND published_at IS NULL;
UPDATE sources SET author = 'Abbas Panjwani' WHERE source_id = 'src_31a' AND author IS NULL;
UPDATE sources SET published_at = '2020-07-21' WHERE source_id = 'src_31a' AND published_at IS NULL;
UPDATE sources SET author = 'Logan DeLoye' WHERE source_id = 'src_32b' AND author IS NULL;
UPDATE sources SET published_at = '2026-04-23' WHERE source_id = 'src_32b' AND published_at IS NULL;
UPDATE sources SET author = 'Layne Radlauer' WHERE source_id = 'src_32c' AND author IS NULL;
UPDATE sources SET published_at = '2020-02-20' WHERE source_id = 'src_38c' AND published_at IS NULL;
UPDATE sources SET author = 'Rachel Nuwer' WHERE source_id = 'src_03b' AND author IS NULL;
UPDATE sources SET published_at = '2013-10-31' WHERE source_id = 'src_03b' AND published_at IS NULL;
UPDATE sources SET author = 'Madison Dapcevich' WHERE source_id = 'src_05a' AND author IS NULL;
UPDATE sources SET published_at = '2023-11-28' WHERE source_id = 'src_05a' AND published_at IS NULL;
UPDATE sources SET author = 'Kushel Madhusoodan' WHERE source_id = 'src_31b' AND author IS NULL;
UPDATE sources SET published_at = '2023-03-03' WHERE source_id = 'src_31b' AND published_at IS NULL;
UPDATE sources SET author = 'John M. Cunningham' WHERE source_id = 'src_32a' AND author IS NULL;
UPDATE sources SET author = 'Rhitu Chatterjee, Carmel Wroth' WHERE source_id = 'src_51b' AND author IS NULL;
UPDATE sources SET author = 'Nevin Thompson' WHERE source_id = 'src_49a' AND author IS NULL;
-- src_38b: the page only shows "Updated: March 22, 2021", so that date moves from published_at to updated_at
UPDATE sources SET published_at = NULL WHERE source_id = 'src_38b' AND published_at = '2021-03-22';
UPDATE sources SET updated_at = '2024-03-13' WHERE source_id = 'src_03b' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2023-03-22' WHERE source_id = 'src_16a' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2026-11-25' WHERE source_id = 'src_32a' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2021-03-29' WHERE source_id = 'src_32c' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2021-03-22' WHERE source_id = 'src_38b' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2020-03-26' WHERE source_id = 'src_38c' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2023-03-30' WHERE source_id = 'src_42b' AND updated_at IS NULL;
UPDATE sources SET updated_at = '2016-01-18' WHERE source_id = 'src_49a' AND updated_at IS NULL;
COMMIT;
SELECT source_id, outlet, author, published_at, updated_at FROM sources WHERE source_id IN ('src_01a', 'src_05b', 'src_09b', 'src_19b', 'src_24b', 'src_25b', 'src_31a', 'src_32b', 'src_32c', 'src_38c', 'src_03b', 'src_05a', 'src_31b', 'src_32a', 'src_51b', 'src_49a', 'src_16a', 'src_38b', 'src_42b') ORDER BY source_id;
