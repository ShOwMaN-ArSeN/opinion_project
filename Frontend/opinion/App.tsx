import { StatusBar } from 'expo-status-bar';
import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font'
import { Colors } from './shared/tokens';
import { SignInScreen } from './screens/signInScreen';
import { SignUpScreen } from './screens/signUpScreen';
import { PostsScreen } from './screens/postsScreen';
import { ProfileScreen } from './screens/profileScreen';
import { ChatsScreen } from './screens/chatsScreen';
import { ActivityScreen } from './screens/activityScreen';
import { PrivateChatScreen } from './screens/privateChatScreen';

SplashScreen.preventAutoHideAsync();
const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    'openSansBold': require('./assets/fronts/OpenSans-Bold.ttf'),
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
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top']} onLayout={onLayoutRootView}>
        <StatusBar style="auto"/>
        <NavigationContainer>
          <Stack.Navigator id="mainStack" screenOptions={{headerShown: false, animation: 'none'}}>
            {/* <Stack.Screen name="signIn" component={SignInScreen} options={{animation: 'slide_from_left', animationDuration: 700}} />
            <Stack.Screen name="signUp" component={SignUpScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/> */}
            <Stack.Screen name="posts" component={PostsScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="chats" component={ChatsScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="activity" component={ActivityScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="profile" component={ProfileScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="privateChat" component={PrivateChatScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
});
