import React from 'react';
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useAppTheme } from '../theme/AppTheme';

//iOS number pads and multi-line fields have no key that closes the keyboard, so users had to find
//an empty spot to tap. A "Done" bar above the keyboard makes closing it visible (Nielsen 6, user control).
//Give a TextInput inputAccessoryViewID={KEYBOARD_DONE_ID} and render <KeyboardDoneBar /> once on the screen.
export const KEYBOARD_DONE_ID = 'facttrace-keyboard-done';

export default function KeyboardDoneBar() {
  const { colors } = useAppTheme();

  if (Platform.OS !== 'ios') return null;

  return (
    <InputAccessoryView nativeID={KEYBOARD_DONE_ID}>
      <View
        style={[
          styles.bar,
          { backgroundColor: colors.surfaceElevated, borderTopColor: colors.border },
        ]}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Close keyboard"
          onPress={() => Keyboard.dismiss()}
          style={styles.button}
        >
          <Text style={[styles.text, { color: colors.blue }]}>Done</Text>
        </TouchableOpacity>
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
  },
  button: {
    minHeight: 44,
    minWidth: 64,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});
