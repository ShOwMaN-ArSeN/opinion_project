import { StatusBar } from 'expo-status-bar';
import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font'

import { SignInScreen } from './screens/signInScreen';
import { SignUpScreen } from './screens/signUpScreen';
import { PostsScreen } from './screens/postsScreen';
import { ProfileScreen } from './screens/profileScreen';

SplashScreen.preventAutoHideAsync();
const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    'openSansSemiBold': require('./assets/fronts/OpenSans-SemiBold.ttf'),
    'openSansMedium': require('./assets/fronts/OpenSans-Medium.ttf'),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  };

  return (
    <View style={styles.mainContainer} onLayout={onLayoutRootView}>
      <StatusBar style="auto"/>
      <NavigationContainer>
        <Stack.Navigator id="mainStack" screenOptions={{ headerShown: false, animation: 'none' }}>
          {/* <Stack.Screen name="signIn" component={SignInScreen} />
          <Stack.Screen name="signUp" component={SignUpScreen} /> */}
          <Stack.Screen name="posts" component={PostsScreen} />
          <Stack.Screen name="profile" component={ProfileScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
});
