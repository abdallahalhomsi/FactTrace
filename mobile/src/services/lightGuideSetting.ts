import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

//light guide setting (Profile): the "Meet the light" screen and the "Light key" tab.
//Study: Meet the light before the FactTrace practice claim, Light key in FactTrace trials.
//Normal mode: Meet the light once before the first scan, Light key on the review and results screens.
//Kept on this phone so the researcher can switch it off for a study. On by default.
const STORAGE_KEY = '@facttrace/light-guide';
//normal mode: whether Meet the light has been shown before a scan on this phone
const NORMAL_INTRO_KEY = '@facttrace/light-guide-normal-intro-seen';
const DEFAULT_ENABLED = true;

let cached: boolean | null = null;
const listeners = new Set<(enabled: boolean) => void>();

export async function getLightGuideEnabled(): Promise<boolean> {
  if (cached !== null) return cached;
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    cached = stored === null ? DEFAULT_ENABLED : stored === 'on';
  } catch {
    cached = DEFAULT_ENABLED;
  }
  return cached;
}

export async function setLightGuideEnabled(enabled: boolean): Promise<void> {
  cached = enabled;
  listeners.forEach(listener => listener(enabled));
  await AsyncStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  //turning the guide back on shows Meet the light again before the next normal scan
  if (enabled) await setNormalIntroSeen(false);
}

export async function getNormalIntroSeen(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(NORMAL_INTRO_KEY)) === 'yes';
  } catch {
    return false;
  }
}

export async function setNormalIntroSeen(seen: boolean): Promise<void> {
  try {
    if (seen) await AsyncStorage.setItem(NORMAL_INTRO_KEY, 'yes');
    else await AsyncStorage.removeItem(NORMAL_INTRO_KEY);
  } catch {
    //not critical: at worst the guide is shown again
  }
}

//current value plus a setter; every screen using it updates when it changes
export function useLightGuideEnabled(): {
  enabled: boolean;
  ready: boolean;
  setEnabled: (enabled: boolean) => void;
} {
  const [enabled, setEnabledState] = useState<boolean>(cached ?? DEFAULT_ENABLED);
  const [ready, setReady] = useState<boolean>(cached !== null);

  useEffect(() => {
    let active = true;
    const listener = (value: boolean) => {
      if (active) setEnabledState(value);
    };
    listeners.add(listener);
    void getLightGuideEnabled().then(value => {
      if (!active) return;
      setEnabledState(value);
      setReady(true);
    });
    return () => {
      active = false;
      listeners.delete(listener);
    };
  }, []);

  const setEnabled = useCallback((value: boolean) => {
    void setLightGuideEnabled(value);
  }, []);

  return { enabled, ready, setEnabled };
}
