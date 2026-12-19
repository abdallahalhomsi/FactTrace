-- pilot changes (19 Dec 2026): the study uses 12 claims instead of 16, and the app logs time spent outside the app per trial
-- 1. sets A and B keep 5 claims each (2 true, 3 not true); claim_24, claim_03, claim_38 and claim_05 leave the study sets
--    (they stay in the database for normal mode); card numbers on the printed cards do not change
-- 2. two new columns: time outside the app up to the device press, and how many times the participant left the app
-- run once on an existing database, then restart the backend; new databases get both from schema.sql and seed_claims.sql
-- Get-Content database\iteration6_twelve_claims_time_outside.sql | docker exec -i facttrace-mysql mysql -u root -pfacttrace123 facttrace
UPDATE claims SET study_set = NULL, study_position = NULL WHERE claim_id IN ('claim_24', 'claim_03', 'claim_38', 'claim_05');
UPDATE claims SET study_position = 1 WHERE claim_id = 'claim_11';
UPDATE claims SET study_position = 2 WHERE claim_id = 'claim_39';
UPDATE claims SET study_position = 3 WHERE claim_id = 'claim_33';
UPDATE claims SET study_position = 4 WHERE claim_id = 'claim_31';
UPDATE claims SET study_position = 5 WHERE claim_id = 'claim_09';
UPDATE claims SET study_position = 1 WHERE claim_id = 'claim_16';
UPDATE claims SET study_position = 2 WHERE claim_id = 'claim_25';
UPDATE claims SET study_position = 3 WHERE claim_id = 'claim_15';
UPDATE claims SET study_position = 4 WHERE claim_id = 'claim_32';
UPDATE claims SET study_position = 5 WHERE claim_id = 'claim_51';
ALTER TABLE decisions
  ADD COLUMN time_outside_app_ms INT UNSIGNED NULL AFTER browser_search_count,
  ADD COLUMN left_app_count SMALLINT UNSIGNED NULL AFTER time_outside_app_ms;
SELECT study_set, COUNT(*) AS claims, SUM(correct_answer = 'true') AS true_claims FROM claims WHERE study_set IS NOT NULL GROUP BY study_set;
