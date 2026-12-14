import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  LIGHT_GROUP_TITLES,
  LIGHT_GUIDE_COLORS,
  LIGHT_STATES,
} from '../../constants/lightStates';
import LightBulb from './LightBulb';
import LightStateRow from './LightStateRow';

type Props = {
  //called each time the key is opened, so a caller can count it
  onOpen?: () => void;
};

//"Light key": a small tab on the right edge, closed by default; tapping it slides up the meaning of every light.
//The bulbs only animate while the sheet is open, so they never compete with the real device light.
export default function LightKeyTab({ onOpen }: Props) {
  const [open, setOpen] = useState(false);

  const openKey = () => {
    setOpen(true);
    onOpen?.();
  };

  return (
    <>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Open the light key"
        activeOpacity={0.85}
        style={styles.tab}
        onPress={openKey}
      >
        <LightBulb color="white" pattern="steady" size={28} />
        <Text style={styles.tabText}>Light key</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable
          style={styles.backdrop}
          accessibilityLabel="Close the light key"
          onPress={() => setOpen(false)}
        />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.sheetHeader}>
            <Text accessibilityRole="header" style={styles.sheetTitle}>
              Light key
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close the light key"
              style={styles.closeButton}
              onPress={() => setOpen(false)}
            >
              <Ionicons name="close" size={22} color={LIGHT_GUIDE_COLORS.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.sheetContent}>
            {(['result', 'checking', 'press'] as const).map(group => (
              <View key={group} style={styles.group}>
                <Text style={styles.groupLabel}>{LIGHT_GROUP_TITLES[group]}</Text>
                {LIGHT_STATES.filter(state => state.group === group).map(state => (
                  <LightStateRow key={state.key} state={state} />
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  tab: {
    position: 'absolute',
    right: 0,
    top: '42%',
    width: 48,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    backgroundColor: LIGHT_GUIDE_COLORS.background,
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  tabText: {
    color: LIGHT_GUIDE_COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(13, 31, 51, 0.45)',
  },
  sheet: {
    maxHeight: '80%',
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: LIGHT_GUIDE_COLORS.background,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sheetTitle: {
    color: LIGHT_GUIDE_COLORS.text,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LIGHT_GUIDE_COLORS.card,
  },
  sheetContent: {
    gap: 12,
    paddingBottom: 8,
  },
  group: {
    gap: 8,
  },
  groupLabel: {
    color: LIGHT_GUIDE_COLORS.label,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});

