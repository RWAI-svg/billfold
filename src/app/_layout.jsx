import React from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FONTS } from '../sketch/fonts';
import { FrameContext } from '../sketch/FrameContext';
import { frameSize } from '../sketch/frame';

// The screens draw their own status bar, so the system one is hidden.
export default function RootLayout() {
  const [loaded, error] = useFonts(FONTS);
  const frame = frameSize(useWindowDimensions(), Platform.OS === 'web');
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: "#fafcff" }} />;
  return (
    <SafeAreaProvider>
      <StatusBar hidden />
      <FrameContext.Provider value={frame}>
        {/* The same two views either way, so resizing keeps the current screen. */}
        <View style={frame.framed ? styles.page : styles.fill}>
          <View style={frame.framed ? [styles.phone, { width: frame.width, height: frame.height }] : styles.fill}>
            <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
          </View>
        </View>
      </FrameContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e6eeec' },
  phone: { overflow: 'hidden', borderRadius: 36, boxShadow: '0px 18px 48px rgba(19, 78, 74, 0.28)' },
});
