//the device light states as participants see them; names match the result labels on screen
//(Close wording match, Similar wording, Not in our set) and the timings match
//firmware/facttrace_device/signals.h and docs/device-signal-spec.md
export type LightPattern =
  | 'dim' //steady, low brightness
  | 'steady'
  | 'breathe' //fades in and out over 1.5 s
  | 'slow' //on 500 ms, off 500 ms
  | 'double' //on 150, off 150, on 150, off 1050
  | 'flash' //one 300 ms flash (shown repeating in the legend)
  | 'reject'; //three quick dim blinks (shown repeating in the legend)

export type LightColor = 'blue' | 'white';

export type LightGroup = 'result' | 'checking' | 'press';

export type LightState = {
  key: string;
  group: LightGroup;
  color: LightColor;
  pattern: LightPattern;
  name: string;
  patternText: string;
  meaning: string;
};

export const LIGHT_STATES: LightState[] = [
  {
    key: 'strong_match',
    group: 'result',
    color: 'blue',
    pattern: 'steady',
    name: 'Close wording match',
    patternText: 'Blue, steady',
    meaning: 'Very similar wording is in our set.',
  },
  {
    key: 'weak_match',
    group: 'result',
    color: 'blue',
    pattern: 'slow',
    name: 'Similar wording',
    patternText: 'Blue, slow blink',
    meaning: "Check it's the claim you saw.",
  },
  {
    key: 'no_match',
    group: 'result',
    color: 'blue',
    pattern: 'double',
    name: 'Not in our set',
    patternText: 'Blue, double blink',
    meaning: 'Not in our set. Not the same as false.',
  },
  {
    key: 'ready',
    group: 'checking',
    color: 'white',
    pattern: 'dim',
    name: 'Ready',
    patternText: 'Dim white, steady',
    meaning: 'Start checking.',
  },
  {
    key: 'processing',
    group: 'checking',
    color: 'white',
    pattern: 'breathe',
    name: 'Checking',
    patternText: 'White, fading in and out',
    meaning: "Wait, presses don't count yet.",
  },
  {
    key: 'recorded',
    group: 'press',
    color: 'white',
    pattern: 'flash',
    name: 'Choice recorded',
    patternText: 'One white flash',
    meaning: 'Your press was saved.',
  },
  {
    key: 'rejected',
    group: 'press',
    color: 'white',
    pattern: 'reject',
    name: 'Not recorded',
    patternText: 'Three quick dim blinks',
    meaning: 'Too early. Press again.',
  },
];

export const LIGHT_GROUP_TITLES: Record<LightGroup, string> = {
  result: 'The result',
  checking: 'While you check',
  press: 'After you press',
};

//light state for a result screen's match status
export function lightStateForMatch(
  status: 'strong_match' | 'weak_match' | 'no_match',
): LightState {
  return LIGHT_STATES.find(state => state.key === status) ?? LIGHT_STATES[0];
}

//colours of the light guide (deep blue, like the mockups)
export const LIGHT_GUIDE_COLORS = {
  background: '#0E2B6B',
  card: '#173A85',
  cardBorder: '#2D55A8',
  label: '#9FB8F5',
  text: '#FFFFFF',
  textSecondary: '#DCE6FA',
  bulbBlue: '#5B8CFF',
  bulbWhite: '#FFFFFF',
  bulbOutline: '#9FB4E3',
};
