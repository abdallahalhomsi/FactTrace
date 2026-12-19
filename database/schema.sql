-- facttrace database schema (mysql 8.0.16 or newer)
-- content tables (what the app shows): claims, sources, claim_sources, evidence, provenance_signals
-- study tables (what the study measures): study_sessions, decisions
-- all times are stored in utc

SET NAMES utf8mb4;

-- one row per claim in the curated dataset
-- study_set and study_position mark the claims participants see, in order (null for claims only in the database)
-- claim_id is also what a qr code contains, for example claim_04
CREATE TABLE claims (
  claim_id              VARCHAR(20)   NOT NULL,
  claim_text            TEXT          NOT NULL,
  correct_answer        ENUM('true','false','misleading') NOT NULL,
  answer_rationale      TEXT          NULL,
  overall_stance        ENUM('supports','contradicts','mixed','unclear') NOT NULL,
  summary               TEXT          NOT NULL,
  origin_outlet         VARCHAR(200)  NULL,
  origin_author         VARCHAR(200)  NULL,
  origin_first_seen_at  DATE          NULL,
  origin_url            VARCHAR(2048) NULL,
  study_medium          ENUM('printed','screen','qr') NULL,
  study_set             ENUM('practice','A','B') NULL,
  study_position        TINYINT UNSIGNED NULL,
  is_active             BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at            DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at            DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (claim_id),
  UNIQUE KEY uq_claims_study_slot (study_set, study_position),
  CONSTRAINT chk_claims_id CHECK (claim_id REGEXP '^claim_[0-9]{2,3}$'),
  CONSTRAINT chk_claims_study CHECK ((study_set IS NULL) = (study_position IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- one row per source (article, report, fact check, official page)
-- a source can be used by more than one claim, through claim_sources
CREATE TABLE sources (
  source_id     VARCHAR(20)   NOT NULL,
  title         VARCHAR(500)  NOT NULL,
  outlet        VARCHAR(200)  NOT NULL,
  author        VARCHAR(200)  NULL,
  published_at  DATE          NULL,
  updated_at    DATE          NULL, -- last update date shown on the page, null if the page shows none
  url           VARCHAR(2048) NOT NULL,
  source_type   ENUM('news','fact_check','official','academic','social') NOT NULL,
  accessed_at   DATE          NULL,
  PRIMARY KEY (source_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- which sources belong to which claim, and which one is the primary source for that claim
CREATE TABLE claim_sources (
  claim_id       VARCHAR(20)       NOT NULL,
  source_id      VARCHAR(20)       NOT NULL,
  is_primary     BOOLEAN           NOT NULL DEFAULT FALSE,
  display_order  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (claim_id, source_id),
  KEY idx_claim_sources_source (source_id),
  CONSTRAINT fk_claim_sources_claim FOREIGN KEY (claim_id) REFERENCES claims (claim_id) ON DELETE CASCADE,
  CONSTRAINT fk_claim_sources_source FOREIGN KEY (source_id) REFERENCES sources (source_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- one finding about a claim, taken from one of that claim's sources
-- the foreign key on (claim_id, source_id) means evidence can only use a source linked to the same claim
CREATE TABLE evidence (
  evidence_id    VARCHAR(20)       NOT NULL,
  claim_id       VARCHAR(20)       NOT NULL,
  source_id      VARCHAR(20)       NOT NULL,
  summary        TEXT              NOT NULL,
  evidence_text  TEXT              NULL,
  stance         ENUM('supports','contradicts','context') NOT NULL,
  display_order  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (evidence_id),
  KEY idx_evidence_claim (claim_id, display_order),
  CONSTRAINT fk_evidence_claim_source FOREIGN KEY (claim_id, source_id) REFERENCES claim_sources (claim_id, source_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- provenance cues shown for a claim, for example "original source found"
-- the "curated dataset" cue is added by the backend to every claim, so it is not stored here
CREATE TABLE provenance_signals (
  signal_id      INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  claim_id       VARCHAR(20)       NOT NULL,
  signal_key     ENUM('original_source','claim_date','independent_sources','source_types') NOT NULL,
  label          VARCHAR(100)      NOT NULL,
  detail         VARCHAR(500)      NOT NULL,
  level          ENUM('positive','neutral','warning') NOT NULL,
  display_order  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (signal_id),
  UNIQUE KEY uq_signals_claim_key (claim_id, signal_key),
  CONSTRAINT fk_signals_claim FOREIGN KEY (claim_id) REFERENCES claims (claim_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- one row per study participant: their anonymous code and which condition they did first
CREATE TABLE study_sessions (
  participant_id          VARCHAR(4)   NOT NULL,
  condition_order         ENUM('app_first','browser_first') NOT NULL,

  -- which claim set comes first; with condition_order this gives 4 counterbalanced groups
  set_order               ENUM('a_first','b_first') NOT NULL DEFAULT 'a_first',

  age                     TINYINT UNSIGNED NOT NULL,
  gender                  ENUM(
                            'female',
                            'male',
                            'another',
                            'prefer_not_to_say'
                          ) NULL,
  education_level         ENUM(
                            'undergraduate',
                            'graduate',
                            'other'
                          ) NOT NULL,
  faculty                 VARCHAR(100) NULL,
  study_year              TINYINT UNSIGNED NULL,
  smartphone_use          ENUM(
                            'lt_1',
                            '1_3',
                            '3_5',
                            '5_7',
                            'gt_7'
                          ) NOT NULL,

  social_media_use        ENUM(
                            'lt_1',
                            '1_2',
                            '2_4',
                            '4_6',
                            'gt_6'
                          ) NOT NULL,

  fact_check_frequency    TINYINT UNSIGNED NOT NULL,
  source_check_frequency  TINYINT UNSIGNED NOT NULL,
  multi_source_frequency  TINYINT UNSIGNED NOT NULL,

  used_fact_check_tool    BOOLEAN NOT NULL,
  fact_check_tool_name    VARCHAR(200) NULL,
  used_facttrace_before   BOOLEAN NOT NULL,

  started_at              DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  notes                   VARCHAR(500) NULL,

  PRIMARY KEY (participant_id),

  CONSTRAINT chk_sessions_participant
    CHECK (participant_id REGEXP '^P[0-9]{1,3}$'),

  CONSTRAINT chk_sessions_age
    CHECK (age BETWEEN 18 AND 100),

  CONSTRAINT chk_sessions_study_year
    CHECK (study_year IS NULL OR study_year BETWEEN 1 AND 8),

  CONSTRAINT chk_sessions_fact_check_frequency
    CHECK (fact_check_frequency BETWEEN 1 AND 7),

  CONSTRAINT chk_sessions_source_check_frequency
    CHECK (source_check_frequency BETWEEN 1 AND 7),

  CONSTRAINT chk_sessions_multi_source_frequency
    CHECK (multi_source_frequency BETWEEN 1 AND 7)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;

-- one row per answer a participant gives (the study results)
-- no foreign key to study_sessions on purpose, so an answer is never lost because a session row is missing
CREATE TABLE decisions (
  decision_id          CHAR(36)      NOT NULL,
  client_record_id     VARCHAR(64)   NULL,
  participant_id       VARCHAR(4)    NOT NULL,
  study_condition      ENUM('app','browser') NOT NULL,
  trial_index          SMALLINT UNSIGNED NULL,
  is_practice          BOOLEAN       NOT NULL DEFAULT FALSE,
  claim_familiarity    BOOLEAN       NULL,
  app_version          VARCHAR(20)   NULL,
  claim_id             VARCHAR(20)   NULL,
  claim_text           TEXT          NOT NULL,
  original_ocr_text    TEXT          NULL,
  text_was_edited      BOOLEAN       NULL,
  input_source         ENUM('ocr','qr','manual') NULL,
  match_status         ENUM('MATCH','WEAK_MATCH','NO_MATCH') NULL,
  match_score          DECIMAL(4,3)  NULL,
  weak_reason          ENUM('low_ocr_confidence','low_similarity','both') NULL,
  weak_match_confirmed BOOLEAN       NULL,
  fact_check_found     BOOLEAN       NULL,
  ocr_engine           ENUM('cloud_vision','tesseract') NULL,
  ocr_error            ENUM('NO_TEXT','OCR_FAILED','PARTIAL') NULL,
  ocr_confidence       DECIMAL(4,3)  NULL,
  ocr_retakes          TINYINT UNSIGNED NULL,
  decision             VARCHAR(20)   NOT NULL,
  sharing_intention    VARCHAR(20)   NOT NULL,
  sources_opened       JSON          NOT NULL,
  sources_opened_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  browser_searches     JSON          NULL, -- browser study trials: searches started from the app (Search on Google), in order
  browser_search_count SMALLINT UNSIGNED NULL,
  time_outside_app_ms  INT UNSIGNED  NULL, -- study trials: time the app was in the background (browser or a source opened) up to the device press
  left_app_count       SMALLINT UNSIGNED NULL, -- study trials: how many times the participant left the app
  started_at           DATETIME(3)   NOT NULL,
  ended_at             DATETIME(3)   NOT NULL,
  duration_ms          INT UNSIGNED  NOT NULL,
  correct_answer       ENUM('true','false','misleading') NULL,
  was_correct          BOOLEAN       NULL,
  received_at          DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (decision_id),
  UNIQUE KEY uq_decisions_client_record (client_record_id),
  KEY idx_decisions_participant (participant_id),
  KEY idx_decisions_condition_claim (study_condition, claim_id),
  CONSTRAINT fk_decisions_claim FOREIGN KEY (claim_id) REFERENCES claims (claim_id),
  CONSTRAINT chk_decisions_participant CHECK (participant_id REGEXP '^P[0-9]{1,3}$'),
  CONSTRAINT chk_decisions_times CHECK (ended_at >= started_at),
  CONSTRAINT chk_decisions_scores CHECK ((match_score IS NULL OR match_score BETWEEN 0 AND 1) AND (ocr_confidence IS NULL OR ocr_confidence BETWEEN 0 AND 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
-- one row per physical button press on the esp32 device (both conditions)
-- times are taken from the server clock, so trial start, result and press can be compared directly
CREATE TABLE hardware_events (
  event_id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  participant_id    VARCHAR(8)  NOT NULL,
  trial_index       SMALLINT UNSIGNED NOT NULL,
  claim_id          VARCHAR(20) NOT NULL,
  study_condition   ENUM('app','browser') NOT NULL,
  match_state       ENUM('ready','strong_match','weak_match','no_match') NOT NULL, -- what the light showed at the press
  decision          VARCHAR(16) NOT NULL,
  trial_started_at  DATETIME(3) NULL,     -- t0: when the app started the trial
  scan_started_at   DATETIME(3) NULL,     -- t1: when the first ocr or matching request started (app condition only)
  result_shown_at   DATETIME(3) NULL,     -- t2: when the match result reached the light (app condition only)
  received_at       DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), -- t3: when the press arrived
  undo_count        TINYINT UNSIGNED NOT NULL DEFAULT 0, -- presses undone in this trial before this one (slips corrected)
  PRIMARY KEY (event_id),
  UNIQUE KEY uq_hw_participant_trial (participant_id, trial_index),
  KEY idx_hw_claim (claim_id),
  CONSTRAINT fk_hw_claim FOREIGN KEY (claim_id) REFERENCES claims (claim_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- one row per participant per condition: SUS and NASA-TLX, filled in after each block
-- items are stored as answered; the scores are calculated by the backend when saving
CREATE TABLE questionnaire_responses (
  participant_id    VARCHAR(4)  NOT NULL,
  study_condition   ENUM('app','browser') NOT NULL,
  block_index       TINYINT UNSIGNED NOT NULL, -- 1 = first block, 2 = second block

  -- SUS: 10 items, 1 = strongly disagree, 5 = strongly agree (odd items positive, even items negative)
  sus_1  TINYINT UNSIGNED NOT NULL,
  sus_2  TINYINT UNSIGNED NOT NULL,
  sus_3  TINYINT UNSIGNED NOT NULL,
  sus_4  TINYINT UNSIGNED NOT NULL,
  sus_5  TINYINT UNSIGNED NOT NULL,
  sus_6  TINYINT UNSIGNED NOT NULL,
  sus_7  TINYINT UNSIGNED NOT NULL,
  sus_8  TINYINT UNSIGNED NOT NULL,
  sus_9  TINYINT UNSIGNED NOT NULL,
  sus_10 TINYINT UNSIGNED NOT NULL,
  sus_score         DECIMAL(5,2) NOT NULL, -- 0 to 100

  -- NASA-TLX: 6 subscales, 0 to 100 in steps of 5 (performance: 0 = perfect, 100 = failure)
  tlx_mental        TINYINT UNSIGNED NOT NULL,
  tlx_physical      TINYINT UNSIGNED NOT NULL,
  tlx_temporal      TINYINT UNSIGNED NOT NULL,
  tlx_performance   TINYINT UNSIGNED NOT NULL,
  tlx_effort        TINYINT UNSIGNED NOT NULL,
  tlx_frustration   TINYINT UNSIGNED NOT NULL,
  tlx_raw           DECIMAL(5,2) NOT NULL, -- raw TLX: mean of the 6 subscales, 0 to 100

  submitted_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  PRIMARY KEY (participant_id, study_condition),
  -- no foreign key to study_sessions, same as decisions, so answers are never lost because a session row is missing
  CONSTRAINT chk_questionnaire_participant CHECK (participant_id REGEXP '^P[0-9]{1,3}$'),
  CONSTRAINT chk_questionnaire_block CHECK (block_index IN (1, 2)),
  CONSTRAINT chk_questionnaire_sus CHECK (
    sus_1 BETWEEN 1 AND 5 AND sus_2 BETWEEN 1 AND 5 AND sus_3 BETWEEN 1 AND 5 AND sus_4 BETWEEN 1 AND 5 AND
    sus_5 BETWEEN 1 AND 5 AND sus_6 BETWEEN 1 AND 5 AND sus_7 BETWEEN 1 AND 5 AND sus_8 BETWEEN 1 AND 5 AND
    sus_9 BETWEEN 1 AND 5 AND sus_10 BETWEEN 1 AND 5),
  CONSTRAINT chk_questionnaire_tlx CHECK (
    tlx_mental <= 100 AND tlx_physical <= 100 AND tlx_temporal <= 100 AND
    tlx_performance <= 100 AND tlx_effort <= 100 AND tlx_frustration <= 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- browser condition only: sources counted from the screen recording, by two coders working separately
-- one row per trial per coder; "final" is the agreed count used in the analysis (see docs/source-use-metric.md)
-- no foreign key to decisions, same as the other study tables, so a count is never lost
CREATE TABLE browser_source_coding (
  participant_id  VARCHAR(4)        NOT NULL,
  trial_index     SMALLINT UNSIGNED NOT NULL,
  coder           ENUM('coder1','coder2','final') NOT NULL,
  claim_id        VARCHAR(20)       NULL,
  source_count    TINYINT UNSIGNED  NOT NULL, -- distinct evidence sources inspected before the decision
  credible_opened BOOLEAN           NULL,     -- evidence reached: at least one credible source opened before the decision
  notes           VARCHAR(500)      NULL,
  coded_at        DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (participant_id, trial_index, coder),
  CONSTRAINT chk_coding_participant CHECK (participant_id REGEXP '^P[0-9]{1,3}$'),
  CONSTRAINT chk_coding_count CHECK (source_count <= 50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
