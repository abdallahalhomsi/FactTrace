import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';

import {
  LIGHT_GUIDE_COLORS,
  type LightColor,
  type LightPattern,
} from '../../constants/lightStates';

type Props = {
  color: LightColor;
  pattern: LightPattern;
  size?: number;
};

const OFF = 0.08;

//one step of a blink pattern: hold this opacity for this long
type Step = [opacity: number, ms: number];

//same timings as the firmware (signals.h); flash and reject repeat every 2.5 s so they can be seen in the legend
const STEPS: Partial<Record<LightPattern, Step[]>> = {
  slow: [[1, 500], [OFF, 500]],
  double: [[1, 150], [OFF, 150], [1, 150], [OFF, 1050]],
  flash: [[1, 300], [OFF, 2200]],
  reject: [[0.45, 100], [0.06, 233], [0.45, 100], [0.06, 233], [0.45, 100], [0.06, 1734]],
};

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active) setReduce(value);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduce;
}

//a lightbulb whose glow follows one device light pattern; decorative, the name and meaning are always given as text next to it
export default function LightBulb({ color, pattern, size = 48 }: Props) {
  const reduceMotion = useReduceMotion();
  const staticOpacity = pattern === 'dim' ? 0.38 : pattern === 'reject' ? 0.45 : 1;
  const glow = useRef(new Animated.Value(staticOpacity)).current;

  useEffect(() => {
    glow.stopAnimation();
    if (reduceMotion || pattern === 'steady' || pattern === 'dim') {
      glow.setValue(staticOpacity);
      return;
    }
    let animation: Animated.CompositeAnimation;
    if (pattern === 'breathe') {
      glow.setValue(0.1);
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0.1, duration: 750, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
    } else {
      const steps = STEPS[pattern] ?? [];
      animation = Animated.loop(
        Animated.sequence(
          steps.flatMap(([opacity, ms]) => [
            Animated.timing(glow, { toValue: opacity, duration: 0, useNativeDriver: true }),
            Animated.delay(ms),
          ]),
        ),
      );
    }
    animation.start();
    return () => animation.stop();
  }, [glow, pattern, reduceMotion, staticOpacity]);

  const fill = color === 'blue' ? LIGHT_GUIDE_COLORS.bulbBlue : LIGHT_GUIDE_COLORS.bulbWhite;
  const globe = Math.round(size * 0.54);
  const halo = Math.round(size * 0.78);
  const top = Math.round(size * 0.04);

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={[
          styles.circle,
          {
            width: halo,
            height: halo,
            borderRadius: halo / 2,
            left: (size - halo) / 2,
            top,
            backgroundColor: fill,
            opacity: Animated.multiply(glow, 0.28),
          },
        ]}
      />
      <Animated.View
        style={[
          styles.circle,
          {
            width: globe,
            height: globe,
            borderRadius: globe / 2,
            left: (size - globe) / 2,
            top: top + (halo - globe) / 2,
            backgroundColor: fill,
            opacity: glow,
          },
        ]}
      />
      <View
        style={[
          styles.circle,
          {
            width: globe,
            height: globe,
            borderRadius: globe / 2,
            left: (size - globe) / 2,
            top: top + (halo - globe) / 2,
            borderWidth: 1.5,
            borderColor: LIGHT_GUIDE_COLORS.bulbOutline,
          },
        ]}
      />
      <View
        style={[
          styles.base,
          {
            width: size * 0.25,
            height: size * 0.08,
            left: size * 0.375,
            top: size * 0.73,
          },
        ]}
      />
      <View
        style={[
          styles.base,
          {
            width: size * 0.19,
            height: size * 0.06,
            left: size * 0.405,
            top: size * 0.84,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
  },
  base: {
    position: 'absolute',
    borderRadius: 2,
    backgroundColor: LIGHT_GUIDE_COLORS.bulbOutline,
  },
});
