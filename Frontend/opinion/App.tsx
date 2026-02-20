import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect } from 'react';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LogInScreen } from './screens/logInScreen'
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font'

SplashScreen.preventAutoHideAsync();

// SplashScreen.setOptions({
//   duration: 1000,
//   fade: true,
// });

export default function App() {
  const [fontsLoaded] = useFonts({
    'robotBold': require('./assets/fronts/Roboto-SemiBold.ttf'),
    'robotMedium': require('./assets/fronts/Roboto-Medium.ttf'),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.mainContainer} onLayout={onLayoutRootView}>
      <StatusBar style="auto"/>
      <LogInScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
});
