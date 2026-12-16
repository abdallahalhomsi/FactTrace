-- browser searches (16 Dec 2026): browser study trials open Google from the app with the participant's own search,
-- in English and with web results only (no AI answers); every search started from the app is saved with the decision
-- run once on an existing database; new databases get the columns from schema.sql
-- Get-Content database\iteration5_browser_searches.sql | docker exec -i facttrace-mysql mysql -u root -pfacttrace123 facttrace
ALTER TABLE decisions
  ADD COLUMN browser_searches JSON NULL AFTER sources_opened_count,
  ADD COLUMN browser_search_count SMALLINT UNSIGNED NULL AFTER browser_searches;
