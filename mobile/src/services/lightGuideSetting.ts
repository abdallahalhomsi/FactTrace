import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

//study setting: the "Meet the light" screen before the FactTrace practice claim
//and the "Light key" tab on the results screen during FactTrace study trials.
//Kept on this phone (the study phone) so the researcher can switch it off for the
//pilot and the main study if the team decides against it. On by default.
const STORAGE_KEY = '@facttrace/light-guide';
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
