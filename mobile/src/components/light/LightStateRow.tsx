import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { LIGHT_GUIDE_COLORS, type LightState } from '../../constants/lightStates';
import LightBulb from './LightBulb';

//one light state in a row: bulb, name, pattern and meaning (used in the intro and in the Light key sheet)
export default function LightStateRow({ state }: { state: LightState }) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${state.name}. ${state.patternText}. ${state.meaning}`}
    >
      <LightBulb color={state.color} pattern={state.pattern} size={40} />
      <View style={styles.textGroup}>
        <Text style={styles.name}>{state.name}</Text>
        <Text style={styles.detail}>
          {state.patternText} · {state.meaning}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: LIGHT_GUIDE_COLORS.card,
  },
  textGroup: {
    flex: 1,
  },
  name: {
    color: LIGHT_GUIDE_COLORS.text,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  detail: {
    color: LIGHT_GUIDE_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
});
