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
import { OpineScreen } from './screens/opineScreen';
import { ProfileScreen } from './screens/profileScreen';
import { ChatsScreen } from './screens/chatsScreen';
import { LikesScreen } from './screens/likesScreen';
import { PrivateChatScreen } from './screens/privateChatScreen';
import { SettingsScreen } from './screens/settingsScreen';
import { EditProfileScreen } from './screens/editProfileScreen';
import { AnalyticsScreen } from './screens/analyticsScreen';
import { NewMessageScreen } from './screens/newMessageScreen';
import { NewOpineScreen } from './screens/newOpineScreen';
import { SearchScreen } from './screens/searchScreen';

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
            <Stack.Screen name="opine" component={OpineScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="chats" component={ChatsScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="likes" component={LikesScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="profile" component={ProfileScreen} options={{animation: 'fade', animationDuration: 100}}/>
            <Stack.Screen name="privateChat" component={PrivateChatScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="settings" component={SettingsScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editProfile" component={EditProfileScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="analytics" component={AnalyticsScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="newMessage" component={NewMessageScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="search" component={SearchScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="newOpine" component={NewOpineScreen} options={{animation: 'slide_from_bottom', animationDuration: 350}}/>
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
