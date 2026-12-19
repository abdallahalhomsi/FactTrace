//shapes of every request and response the api sends, so frontend and backend agree
//the frontend should keep an identical copy in mobile/src/types/api.ts

import { ClaimSource, FactCheckResult, MatchStatus, OcrEngine, OcrError } from "./shared"; //types agreed with manaal in shared.ts

//---------- response envelope ----------

//every response is either a success or a failure, the app checks "success" first
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

//a successful response: the useful content is inside "data"
export interface ApiSuccess<T> {
  success: true;
  data: T;
}

//a failed response: what went wrong is inside "error"
export interface ApiFailure {
  success: false;
  error: ApiError;
}

//details of an error
export interface ApiError {
  code: ErrorCode; //short fixed code the app can switch on
  message: string; //human readable text for debugging, not meant for participants
  details?: unknown; //optional extra info, for example which fields failed validation
}

//every error code the api can send, with the http status it comes with
//ocr results like no text or partial are not errors, /ocr returns them as normal data
export type ErrorCode =
  | "VALIDATION_ERROR" //400: a field is missing or has the wrong type
  | "IMAGE_REQUIRED" //400: /ocr was called without a photo in the "image" field
  | "UNSUPPORTED_MEDIA_TYPE" //415: the file is not a jpeg, png or webp
  | "FILE_TOO_LARGE" //413: the photo is bigger than the size limit
  | "PAYLOAD_TOO_LARGE" //413: the json body is bigger than the size limit
  | "CLAIM_NOT_FOUND" //404: no claim with that id
  | "NOT_FOUND" //404: the url does not exist
  | "DEVICE_CONFLICT" //409: button press that cannot be accepted for the current trial
  | "SESSION_NOT_FINISHED" //409: the debrief was asked for before every study claim had a decision
  | "INTERNAL_ERROR"; //500: something unexpected broke on the server

//---------- claims, sources and evidence ----------

//what kind of place a source comes from
export type SourceType = "news" | "fact_check" | "official" | "academic" | "social";

//one source the user can open
export interface Source {
  id: string; //unique id, used when logging which sources were opened
  title: string; //article or page title
  outlet: string; //who published it
  author: string | null; //null when there is no named author
  publishedAt: string | null; //date as yyyy-mm-dd, null if unknown
  updatedAt: string | null; //last update date shown on the page as yyyy-mm-dd, null if none
  url: string; //link that opens the source
  type: SourceType; //kind of source
  isPrimary: boolean; //true if this is the original or main source for the claim
}

//whether a piece of evidence backs the claim, goes against it, or just adds context
export type EvidenceStance = "supports" | "contradicts" | "context";

//one short finding linked to a source
export interface Evidence {
  id: string; //unique id
  summary: string; //one or two sentences in plain words
  stance: EvidenceStance; //how it relates to the claim
  sourceId: string; //id of the source this finding comes from
}

//overall direction of all the evidence for one claim
//this describes the evidence, it is not a verdict: the participant still decides for themselves
export type OverallStance = "supports" | "contradicts" | "mixed" | "unclear";

//how a provenance signal should be colored in the app
export type SignalLevel = "positive" | "neutral" | "warning";

//one provenance cue shown to the user, for example "original source found"
export interface ProvenanceSignal {
  key: "original_source" | "claim_date" | "independent_sources" | "source_types" | "dataset"; //which kind of cue this is
  label: string; //short title
  detail: string; //one sentence explanation
  level: SignalLevel; //color hint
}

//what get /claims/:id returns
//it deliberately has no verdict or correct answer, that is kept on the server for scoring only
export interface ClaimDetail {
  claimId: string; //id of the claim
  text: string; //the claim exactly as stored
  origin: {
    outlet: string | null; //where the claim first appeared, if known
    author: string | null; //who first said it, if known
    firstSeenAt: string | null; //earliest date we know of, yyyy-mm-dd
    url: string | null; //link to the first appearance, if any
  };
  overallStance: OverallStance; //what the evidence points to overall, the app can show it or hide it
  summary: string; //short plain text of what was found, for a "what we found" section
  provenanceSignals: ProvenanceSignal[]; //cues about where the claim came from
  evidence: Evidence[]; //findings about the claim
  sources: Source[]; //every source used by the evidence
}

//---------- verify (one call for the frontend's results screen) ----------

//match labels in the format the frontend already uses
export type VerifyMatchStatus = "strong_match" | "weak_match" | "no_match";

//one evidence card, in the exact field names the frontend's evidencesource type uses
export interface VerifyEvidence {
  id: string; //evidence id, also used to open the evidence details screen
  sourceId: string; //source id used for study source-opening logs
  title: string; //source title
  sourceName: string; //who published it, for example "city transport office"
  organization?: string; //kind of source as readable text, for example "official source"
  author?: string; //left out when there is no named author
  publicationDate?: string; //readable date like "october 2026", left out if unknown
  updatedDate?: string; //readable last update date, left out if the page shows none
  summary: string; //short finding in plain words
  evidenceText: string; //full explanation for the evidence details screen
  originalUrl?: string; //link for "open original source"
  provenance?: string; //where this record came from, ends with the curated dataset
  isPrimary: boolean; //true for the main or original source
  //extras the frontend may use or ignore
  stance?: EvidenceStance; //supports, contradicts or context; not sent while SHOW_VERDICT_HINTS is off
  sourceType: SourceType; //raw source kind
  publishedAt: string | null; //raw date yyyy-mm-dd
  updatedAt: string | null; //raw update date yyyy-mm-dd
}

//what post /api/verify returns: the frontend's verificationresult shape plus a few extras
export interface VerifyResponse {
  originalClaim: string; //the text the user confirmed (or the stored text for qr scans)
  matchedClaim?: string; //the stored claim it matched, left out on no match
  matchStatus: VerifyMatchStatus; //strong, weak or no match
  matchScore?: number; //match score from 0 to 100
  explanation?: string; //"what we found" text, or why nothing was found
  evidence: VerifyEvidence[]; //evidence cards, empty on no match
  //extras the frontend may use or ignore
  claimId: string | null; //matched claim id, needed later for /api/decisions
  matchExplanation: string; //plain words on how sure the match is (the prof asked users to be able to recognise uncertain matches)
  weakReason?: "low_ocr_confidence" | "low_similarity" | "both"; //only on weak matches
  overallStance?: OverallStance; //what the evidence points to overall, left out on no match
  datasetNotice: string; //reminder that results come from a curated dataset, not independent verification
  provenanceSignals: ProvenanceSignal[]; //provenance cues, empty on no match
  factCheck?: FactCheckResult; //google fact check result on no match (coming from manaal's service)
}

//---------- decisions (study logging) ----------

//the correct answer stored for each claim, used only for scoring and never sent to the app
export type ClaimAnswer = "true" | "false" | "misleading";
//which study condition the participant was in
export type StudyCondition = "app" | "browser";

//what the app sends when the participant records their decision
export interface DecisionRequest {
  participantId: string; //anonymous code like p07, never a name or student id
  condition: StudyCondition; //app or browser baseline
  claimId: string | null; //the claim being checked (in the browser condition too, so accuracy can be scored), null only if unknown
  claimText: string; //the claim text the participant checked
  originalOcrText?: string; //raw ocr text before the participant edited it
  inputSource?: ClaimSource; //how the claim got in: ocr, qr or typed
  matchStatus?: MatchStatus; //what matching returned
  ocrEngine?: OcrEngine | null; //which engine read the photo (from the /ocr result), null if no photo was used
  ocrError?: OcrError; //ocr outcome from the /ocr result: no_text, ocr_failed, partial or null
  ocrConfidence?: number | null; //confidence from the /ocr result, 0 to 1
  ocrRetakes?: number | null; //times the user tapped retake photo on this claim, 0 means no retake (counted by the app)
  matchScore?: number | null; //matchscore from the /verify result, 0 to 100 (stored as 0 to 1)
  weakReason?: "low_ocr_confidence" | "low_similarity" | "both" | null; //weakreason from the /verify result
  weakMatchConfirmed?: boolean | null; //answer to "is this the claim you saw?", only on weak matches
  factCheckFound?: boolean | null; //true if the /verify result had factcheck.found true, only on no matches
  browserSearches?: string[] | null; //browser study trials: searches the participant started from the app (Search on Google), in order
  timeOutsideAppMs?: number | null; //study trials: time the app was in the background (browser or sources) up to the device press
  leftAppCount?: number | null; //study trials: how many times the participant left the app during the trial
  clientRecordId?: string; //id the app makes for this answer, stops the same answer being saved twice
  trialIndex?: number;
  //true for warm-up claims
  isPractice?: boolean;
  /*
  * Whether the participant had seen/heard
  * this claim before the study.
  *
  * null/undefined is allowed for practice
  * or old/non-study records.
  */
  claimFamiliarity?:
    | boolean
    | null;
  appVersion?: string;
  decision: string; //the participant's verdict, one of the values from get /api/config
  sharingIntention: string; //would they share it, one of the values from get /api/config
  sourcesOpened: string[]; //source ids (app) or urls (browser) the participant opened
  startedAt: string; //iso time the task started
  endedAt: string; //iso time the decision was submitted
}

//what post /decisions returns
export interface DecisionResponse {
  decisionId: string; //id of the saved decision
  durationMs: number; //how long the task took in milliseconds
}

//which condition the participant did first (for counterbalancing)
export type ConditionOrder = "app_first" | "browser_first";

//which claim set comes first (with ConditionOrder this gives 4 counterbalanced groups)
export type SetOrder = "a_first" | "b_first";

export type GenderOption =
  | "female"
  | "male"
  | "another"
  | "prefer_not_to_say";

export type EducationLevel =
  | "undergraduate"
  | "graduate"
  | "other";

export type SmartphoneUseRange =
  | "lt_1"
  | "1_3"
  | "3_5"
  | "5_7"
  | "gt_7";

export type SocialMediaUseRange =
  | "lt_1"
  | "1_2"
  | "2_4"
  | "4_6"
  | "gt_6";

//what the app sends to POST /sessions before a participant starts
export interface SessionRequest {
  participantId: string;
  conditionOrder: ConditionOrder;
  setOrder: SetOrder; //filled from the participant number when the app leaves it out

  age: number;

  //optional because participants may choose not to answer gender
  gender?: GenderOption;

  educationLevel: EducationLevel;

  faculty?: string; //e.g. FENS, FASS, SBS; optional
  studyYear?: number; //1 to 8; optional

  smartphoneUse: SmartphoneUseRange;
  socialMediaUse: SocialMediaUseRange;

  //1 = never, 7 = always
  factCheckFrequency: number;
  sourceCheckFrequency: number;
  multiSourceFrequency: number;

  usedFactCheckTool: boolean;
  factCheckToolName?: string;

  usedFactTraceBefore: boolean;

  notes?: string;
}

//what GET /study/assignment returns: the counterbalanced group for one participant
export interface StudyAssignment {
  participantId: string;
  group: 1 | 2 | 3 | 4;
  conditionOrder: ConditionOrder;
  setOrder: SetOrder;
}

//what POST /sessions returns
export interface SessionResponse {
  participantId: string;
  saved: true;
}

//one claim a participant checks, in the order they see it (never includes the answer)
export interface StudyClaim {
  claimId: string; //send this as claimid to /decisions, in the browser condition too
  text: string; //the claim exactly as shown to the participant
  position: number; //order inside its list, starting at 1
}

//what get /api/study/claims returns: the practice claims and the two study sets
//half the participants do set a in the app and set b in the browser, the other half the opposite
export interface StudyClaimsResponse {
  practice: StudyClaim[]; //warm up claims, send isPractice true for these
  setA: StudyClaim[]; //study set a
  setB: StudyClaim[]; //study set b
}

//one answer button the app can show
export interface ChoiceOptionDto {
  value: string; //what to send back to the backend
  label: string; //default button text
}

//what get /api/config returns, so the app can build its answer buttons from the backend
export interface StudyConfigResponse {
  decisionOptions: ChoiceOptionDto[]; //verdict buttons, currently trust / don't trust / unsure
  sharingOptions: ChoiceOptionDto[]; //sharing question answers, currently yes / no / not sure
}

//what get /health returns
export interface HealthResponse {
  status: "ok"; //always "ok" if the server answered
  uptimeSeconds: number; //how long the server has been running
  timestamp: string; //current server time
  ocr: {
    primary: OcrEngine; //which ocr engine is tried first
    cloudVisionKeyFound: boolean; //false means cloud vision is skipped and tesseract is used
  };
}

//NASA-TLX ratings, each 0 to 100 in steps of 5 (performance: 0 = perfect, 100 = failure)
export interface TlxRatings {
  mental: number;
  physical: number;
  temporal: number;
  performance: number;
  effort: number;
  frustration: number;
}

//what the app sends to POST /questionnaires after each block
export interface QuestionnaireRequest {
  participantId: string; //P07 format
  condition: "app" | "browser"; //the tool used in the block just finished
  blockIndex: 1 | 2; //first or second block
  sus: number[]; //10 answers, 1 to 5, in SUS item order
  tlx: TlxRatings;
}

//what POST /questionnaires returns
export interface QuestionnaireResponse {
  participantId: string;
  condition: "app" | "browser";
  susScore: number; //0 to 100
  tlxRaw: number; //0 to 100
}
