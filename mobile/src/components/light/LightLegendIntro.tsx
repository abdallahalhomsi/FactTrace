import React from 'react';
import { Modal, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import {
  LIGHT_GROUP_TITLES,
  LIGHT_GUIDE_COLORS,
  LIGHT_STATES,
} from '../../constants/lightStates';
import LightBulb from './LightBulb';
import LightStateRow from './LightStateRow';

type Props = {
  visible: boolean;
  onDone: () => void;
};

//"Meet the light": shown once per participant before the FactTrace practice claim (when the light guide setting is on).
//It only shows what each light pattern means; nothing is asked or measured.
export default function LightLegendIntro({ visible, onDone }: Props) {
  const results = LIGHT_STATES.filter(state => state.group === 'result');
  const checking = LIGHT_STATES.filter(state => state.group === 'checking');
  const press = LIGHT_STATES.filter(state => state.group === 'press');

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onDone}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            Meet the light
          </Text>
          <Text style={styles.intro}>
            The light on the device shows the same thing as the screen. It never tells you whether a claim is true.
          </Text>

          <Text style={styles.groupLabel}>{LIGHT_GROUP_TITLES.result}</Text>
          <View style={styles.resultGrid}>
            {results.map(state => (
              <View
                key={state.key}
                style={styles.resultCard}
                accessible
                accessibilityLabel={`${state.name}. ${state.patternText}. ${state.meaning}`}
              >
                <LightBulb color={state.color} pattern={state.pattern} size={48} />
                <Text style={styles.resultName}>{state.name}</Text>
                <Text style={styles.resultMeaning}>{state.meaning}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.groupLabel}>{LIGHT_GROUP_TITLES.checking}</Text>
          <View style={styles.rows}>
            {checking.map(state => (
              <LightStateRow key={state.key} state={state} />
            ))}
          </View>

          <Text style={styles.groupLabel}>{LIGHT_GROUP_TITLES.press}</Text>
          <View style={styles.rows}>
            {press.map(state => (
              <LightStateRow key={state.key} state={state} />
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={onDone}>
            <Text style={styles.buttonText}>Got it, start practice</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: LIGHT_GUIDE_COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 10,
  },
  title: {
    color: LIGHT_GUIDE_COLORS.text,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  intro: {
    color: LIGHT_GUIDE_COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  groupLabel: {
    color: LIGHT_GUIDE_COLORS.label,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 6,
  },
  resultGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  resultCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: LIGHT_GUIDE_COLORS.cardBorder,
    backgroundColor: LIGHT_GUIDE_COLORS.card,
  },
  resultName: {
    color: LIGHT_GUIDE_COLORS.text,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  resultMeaning: {
    color: LIGHT_GUIDE_COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    textAlign: 'center',
  },
  rows: {
    gap: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  button: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LIGHT_GUIDE_COLORS.text,
  },
  buttonText: {
    color: LIGHT_GUIDE_COLORS.background,
    fontSize: 16,
    fontWeight: '700',
  },
});
