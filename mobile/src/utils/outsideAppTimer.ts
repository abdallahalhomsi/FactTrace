import { AppState, AppStateStatus } from 'react-native';

//time outside the app per study trial (added after the pilot, 19 Dec 2026)
//the browser condition searches in the phone's browser and FactTrace sources open outside the app too,
//so the time the app spends in the background is time spent on the web, in both conditions
//only a full switch to the background counts: on iPhone, pulling down Control Center or a notification
//only makes the app "inactive", so it is not counted as leaving

type Trial = {
  key: string;
  //[left at, came back at]; came back is null while the participant is still outside the app
  intervals: Array<[number, number | null]>;
};

let current: Trial | null = null;
let listening = false;

function onAppStateChange(state: AppStateStatus) {
  if (!current) return;
  const now = Date.now();
  const last = current.intervals[current.intervals.length - 1];
  if (state === 'background') {
    if (!last || last[1] !== null) current.intervals.push([now, null]);
  } else if (state === 'active') {
    if (last && last[1] === null) last[1] = now;
  }
}

export function outsideAppKey(participantId: string, trialIndex: number): string {
  return `${participantId.toUpperCase()}:${trialIndex}`;
}

//called when a study trial starts (Start Trial), replaces any earlier trial
export function startOutsideAppTimer(key: string): void {
  if (!listening) {
    AppState.addEventListener('change', onAppStateChange);
    listening = true;
  }
  current = { key, intervals: [] };
}

//time outside the app up to the decision (the device press), so time after the press is not counted
//returns nulls if this trial was not timed (for example the app restarted during the trial)
export function readOutsideAppTime(
  key: string,
  untilIso?: string,
): { timeOutsideAppMs: number | null; leftAppCount: number | null } {
  if (!current || current.key !== key) {
    return { timeOutsideAppMs: null, leftAppCount: null };
  }
  const parsed = untilIso ? Date.parse(untilIso) : NaN;
  const until = Number.isNaN(parsed) ? Date.now() : parsed;
  let ms = 0;
  let count = 0;
  for (const [left, back] of current.intervals) {
    if (left > until) continue;
    count += 1;
    ms += Math.max(0, Math.min(back ?? Date.now(), until) - left);
  }
  return { timeOutsideAppMs: Math.round(ms), leftAppCount: count };
}
