-- evidence reached (PP2 feedback, 14 Dec 2026): adds the coders' yes/no for "at least one credible source opened
-- before the decision" to the browser screen-recording coding; see docs/source-use-metric.md
-- run once on an existing database; new databases get the column from schema.sql
-- docker exec -i facttrace-mysql mysql -u root -pfacttrace123 facttrace < database/iteration4_evidence_reached.sql
ALTER TABLE browser_source_coding
  ADD COLUMN credible_opened BOOLEAN NULL AFTER source_count;
