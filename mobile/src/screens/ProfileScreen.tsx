import React, { useState, useMemo } from 'react';

import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ThemeColors } from '../constants/app';
import { useAppTheme } from '../theme/AppTheme';
import { RootStackParamList } from '../navigation/types';
import { signOut } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { saveWalkthroughState } from '../services/walkthroughService';
import { useLightGuideEnabled } from '../services/lightGuideSetting';
import LightLegendIntro from '../components/light/LightLegendIntro';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const { colors: COLORS, isDark, toggleTheme } = useAppTheme();
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);

  const user = useAuth();
  const { enabled: lightGuideEnabled, setEnabled: setLightGuideEnabled } =
    useLightGuideEnabled();

  const [isSigningOut, setIsSigningOut] = useState(false);
  //Meet the light can be opened from here at any time
  const [lightIntroVisible, setLightIntroVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }

    setError(null);
    setIsSigningOut(true);

    try {
      await signOut();

      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch {
      setError('Could not sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleReplayWalkthrough = async () => {
    setError(null);

    try {
      await saveWalkthroughState({
        status: 'in_progress',
        step: 'scan',
      });

      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Home',
            params: {
              walkthroughReplay: true,
            },
          },
        ],
      });
    } catch {
      setError('Could not restart the walkthrough. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity accessibilityLabel="Go back"
          accessibilityRole="button"
          style={styles.backButton}
          onPress={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.popTo('Home')
          }
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={COLORS.textPrimary}
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Profile
        </Text>

        <Text style={styles.subtitle}>
          {user
            ? 'Your FactTrace account'
            : 'You are using FactTrace as a guest.'}
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={42}
              color={COLORS.blue}
            />
          </View>

          <Text style={styles.welcome}>
            {user?.displayName ||
              (user
                ? 'Welcome back!'
                : 'Welcome, Guest!')}
          </Text>

          <Text style={styles.helper}>
            {user?.email ||
              (user
                ? 'Your profile and check history are saved on this device.'
                : 'Scanning works without an account.')}
          </Text>
        </View>

        {error ? (
          <Text
            accessibilityRole="alert"
            style={styles.error}
          >
            {error}
          </Text>
        ) : null}

        <TouchableOpacity
          activeOpacity={0.85}
          accessibilityRole="switch"
          accessibilityState={{
            checked: isDark,
          }}
          accessibilityLabel="Dark theme"
          style={[
            styles.button,
            styles.secondaryButton,
            styles.themeButton,
          ]}
          onPress={toggleTheme}
        >
          <View style={styles.themeButtonContent}>
            <Ionicons
              name={isDark ? 'moon' : 'moon-outline'}
              size={20}
              color={COLORS.blue}
            />

            <View style={styles.themeTextGroup}>
              <Text style={styles.buttonText}>
                Dark Theme
              </Text>

              <Text style={styles.themeState}>
                {isDark ? 'On' : 'Off'}
              </Text>
            </View>

            <Ionicons
              name={
                isDark
                  ? 'toggle'
                  : 'toggle-outline'
              }
              size={32}
              color={
                isDark
                  ? COLORS.blue
                  : COLORS.textMuted
              }
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          accessibilityRole="switch"
          accessibilityState={{
            checked: lightGuideEnabled,
          }}
          accessibilityLabel="Light guide"
          accessibilityHint="Shows the Meet the light screen before the first scan and before the FactTrace practice claim, and the Light key tab on the review and results screens"
          style={[
            styles.button,
            styles.secondaryButton,
            styles.themeButton,
          ]}
          onPress={() =>
            setLightGuideEnabled(!lightGuideEnabled)
          }
        >
          <View style={styles.themeButtonContent}>
            <Ionicons
              name={lightGuideEnabled ? 'bulb' : 'bulb-outline'}
              size={20}
              color={COLORS.blue}
            />

            <View style={styles.themeTextGroup}>
              <Text style={styles.buttonText}>
                Light Guide
              </Text>

              <Text style={styles.themeState}>
                {lightGuideEnabled
                  ? 'On: Meet the light and Light key are shown'
                  : 'Off: no light guide in scans or study trials'}
              </Text>
            </View>

            <Ionicons
              name={
                lightGuideEnabled
                  ? 'toggle'
                  : 'toggle-outline'
              }
              size={32}
              color={
                lightGuideEnabled
                  ? COLORS.blue
                  : COLORS.textMuted
              }
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.button,
            styles.secondaryButton,
          ]}
          onPress={() =>
            void handleReplayWalkthrough()
          }
        >
          <Text style={styles.buttonText}>
            Replay Walkthrough
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Meet the light"
          accessibilityHint="Shows what each device light means"
          style={[
            styles.button,
            styles.secondaryButton,
          ]}
          onPress={() => setLightIntroVisible(true)}
        >
          <Text style={styles.buttonText}>
            Meet the Light
          </Text>
        </TouchableOpacity>

        {user ? (
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isSigningOut}
            style={[
              styles.button,
              styles.primaryButton,
            ]}
            onPress={handleSignOut}
          >
            {isSigningOut ? (
              <ActivityIndicator
                color={COLORS.white}
              />
            ) : (
              <Text style={styles.primaryText}>
                Log Out
              </Text>
            )}
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.button,
                styles.primaryButton,
              ]}
              onPress={() =>
                navigation.navigate('SignUp')
              }
            >
              <Text style={styles.primaryText}>
                Create account
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.button,
                styles.secondaryButton,
              ]}
              onPress={() =>
                navigation.navigate('Login')
              }
            >
              <Text style={styles.buttonText}>
                Log in
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.button,
                styles.outlineButton,
              ]}
              onPress={() =>
                navigation.popTo('Home')
              }
            >
              <Text style={styles.buttonText}>
                Continue as Guest
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <LightLegendIntro
        visible={lightIntroVisible}
        onDone={() => setLightIntroVisible(false)}
      />
    </SafeAreaView>
  );
}

const createStyles = (
  COLORS: ThemeColors,
) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: COLORS.background,
    },

    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },

    content: {
      paddingHorizontal: 24,
      paddingTop: 15,
      paddingBottom: 28,
    },

    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      marginBottom: 10,
    },

    title: {
      color: COLORS.textPrimary,
      fontSize: 26,
      fontWeight: '800',
    },

    subtitle: {
      marginTop: 4,
      color: COLORS.textSecondary,
      fontSize: 14,
    },

    profileCard: {
      minHeight: 235,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 46,
      marginBottom: 40,
      borderRadius: 20,
      backgroundColor: COLORS.surface,
      padding: 22,
    },

    avatar: {
      width: 94,
      height: 94,
      borderRadius: 47,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: COLORS.blueLight,
    },

    welcome: {
      marginTop: 18,
      color: COLORS.textPrimary,
      fontSize: 22,
      fontWeight: '800',
      textAlign: 'center',
    },

    helper: {
      marginTop: 9,
      color: COLORS.textSecondary,
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 19,
    },

    button: {
      minHeight: 50,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
      borderRadius: 13,
    },

    themeButton: {
      paddingHorizontal: 16,
    },

    themeButtonContent: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    themeTextGroup: {
      flex: 1,
    },

    themeState: {
      marginTop: 2,
      color: COLORS.textMuted,
      fontSize: 12,
      fontWeight: '600',
    },

    primaryButton: {
      backgroundColor: COLORS.blue,
    },

    primaryText: {
      color: COLORS.white,
      fontSize: 14,
      fontWeight: '700',
    },

    secondaryButton: {
      backgroundColor: COLORS.blueLight,
    },

    outlineButton: {
      borderWidth: 1,
      borderColor: COLORS.border,
      backgroundColor: COLORS.surface,
    },

    buttonText: {
      color: COLORS.textPrimary,
      fontSize: 14,
      fontWeight: '700',
    },

    error: {
      marginBottom: 12,
      color: COLORS.red,
      fontSize: 13,
    },
  });