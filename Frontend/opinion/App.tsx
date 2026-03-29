import { StatusBar } from 'expo-status-bar';
import { useState, useCallback, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Platform, Vibration } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font'
import { Colors } from './shared/tokens';
import { SignInScreen } from './screens/signInScreen';
import { SignUpScreen } from './screens/signUpScreen';
import { FeedsScreen } from './screens/feedsScreen';
import { UserProfileScreen } from './screens/userProfileScreen';
import { CreateScreen } from './screens/createScreen';
import { ChatsScreen } from './screens/chatsScreen';
import { LikedScreen } from './screens/likedScreen';
import { SavedScreen } from './screens/savedScreen';
import { FollowingScreen } from './screens/followingScreen';
import { PrivateChatScreen } from './screens/privateChatScreen';
import { SettingsScreen } from './screens/settingsScreen';
import { EditProfileScreen } from './screens/editProfileScreen';
import { EditNameScreen } from './screens/editNameScreen';
import { EditUsernameScreen } from './screens/editUsernameScreen';
import { EditBioScreen } from './screens/editBioScreen';
import { EditLinkScreen } from './screens/editLinkScreen';
import { EditBaseInScreen } from './screens/editBaseInScreen';


import { AnalyticsScreen } from './screens/analyticsScreen';
import { NewMessageScreen } from './screens/newMessageScreen';
import { SearchScreen } from './screens/searchScreen';
import { NotificationsScreen } from './screens/notificationsScreem'
import { UserSearchScreen } from './screens/userSearchScreen';
import { FollowingOpineScreen } from './screens/followingOpineScreens';
import * as Haptics from 'expo-haptics';
import Feeds from './assets/images/feeds';
import Chats from './assets/images/chats';
import Plus from './assets/images/plus';
import Notifications from './assets/images/notifications';
import Profile from './assets/images/profile';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from './shared/tokens';

const originalWarn = console.warn;
console.warn = (...args) => {
  const message = args.join(' ');
  if (
    message.includes('[Reanimated] Reading from `value`') || 
    message.includes('expo-av') ||
    message.includes('Non-serializable values were found in the navigation state')
  ) {
    return;
  }
  originalWarn(...args);
};

SplashScreen.preventAutoHideAsync();
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CustomTabBar({ state, navigation }) {
  const addOpinePress = useCallback(() => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      Vibration.vibrate(50);
    }
    navigation.navigate('create');
  }, []);

  const currentIndex = state.index;

  return (
    <View style={styles.bottomBar}>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('feeds')}>
        <Feeds fill={currentIndex === 0 ? "#000" : "#ffffff"} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('notifications')}>
        <Notifications fill={currentIndex === 1 ? "#000" : "#ffffff"} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.plusBackground} onPress={addOpinePress} activeOpacity={1}>
        <Plus />
      </TouchableOpacity>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('chats')}>
        <Chats fill={currentIndex === 2 ? "#000" : "#ffffff"} stroke={currentIndex === 2 ? "#ffffff" : "#000"}/>
      </TouchableOpacity>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('profile')}>
        <Profile fill={currentIndex === 3 ? "#000" : "#ffffff"} />
      </TouchableOpacity>
    </View>
  );
}

function BottomStack() {
  return (
    <Tab.Navigator
      id="bottomStack"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        lazy: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="feeds" component={FeedsScreen} />
      <Tab.Screen name="notifications" component={NotificationsScreen} />
      <Tab.Screen name="chats" component={ChatsScreen} />
      <Tab.Screen name="profile" component={UserProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true)
  const [fontsLoaded] = useFonts({
    'openSansBold': require('./assets/fronts/OpenSans-Bold.ttf'),
    'openSansSemiBold': require('./assets/fronts/OpenSans-SemiBold.ttf'),
    'openSansMedium': require('./assets/fronts/OpenSans-Medium.ttf'),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded && !isLoading) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  useEffect(() => {
    const checkTokens = async () => {
      try {
        const accessToken = await SecureStore.getItemAsync('access_token');
        const refreshToken = await SecureStore.getItemAsync('refresh_token');

        if (!accessToken || !refreshToken) {
          setUserToken(null);
        } else {
          const verifyUser = await fetch(`${BASE_URL}/users/verify_user`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
          });

          if (verifyUser.ok) {
            setUserToken(accessToken);
          } else {
            const response = await fetch(`${BASE_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh_token: refreshToken }),
            });

            if (response.ok) {
              const data = await response.json();
              await SecureStore.setItemAsync('access_token', data.access_token);
              await SecureStore.setItemAsync('refresh_token', data.refresh_token);
              setUserToken(data.access_token);
            } else {
              await SecureStore.deleteItemAsync('access_token');
              await SecureStore.deleteItemAsync('refresh_token');
              setUserToken(null);
            }
          }
        }
      } catch (error) {
        console.log(error);
        setUserToken(null);
      } finally {
        setIsLoading(false); 
      }
    };
    checkTokens();
  }, []);

  if (!fontsLoaded || isLoading) {
    return null;
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <NavigationContainer>
        <BottomSheetModalProvider>
          <Stack.Navigator id="mainStack" initialRouteName={userToken ? "bottom" : "signIn"} screenOptions={{headerShown: false}}>
            <Stack.Screen name="signIn" component={SignInScreen} options={{animation: 'slide_from_left', animationDuration: 700}} />
            <Stack.Screen name="signUp" component={SignUpScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>

            <Stack.Screen name="bottom" component={BottomStack} options={{animation: 'none'}}/>

            <Stack.Screen name="create"component={CreateScreen} options={{animation: 'slide_from_bottom', gestureEnabled: false, animationDuration: 450}}/>
            <Stack.Screen name="privateChat" component={PrivateChatScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="settings" component={SettingsScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editProfile" component={EditProfileScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/> 
            <Stack.Screen name="editName" component={EditNameScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editUsername" component={EditUsernameScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editBio" component={EditBioScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editLink" component={EditLinkScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editBaseIn" component={EditBaseInScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>


            <Stack.Screen name="analytics" component={AnalyticsScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="newMessage" component={NewMessageScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/> 
            <Stack.Screen name="liked" component={LikedScreen} options={{animation: 'slide_from_right', animationDuration: 700}} /> 
            <Stack.Screen name="saved" component={SavedScreen} options={{animation: 'slide_from_right', animationDuration: 700}} /> 
            <Stack.Screen name="following" component={FollowingScreen} options={{animation: 'slide_from_right', animationDuration: 700}} /> 
            <Stack.Screen name="userSearch" component={UserSearchScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="search" component={SearchScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="followingOpine" component={FollowingOpineScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/> 
          </Stack.Navigator>
        </BottomSheetModalProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  bottomBar: {
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
    paddingTop: 5,
    paddingBottom: 28,
    backgroundColor: Colors.white,
  },
  bottomIcon: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  plusBackground: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: Colors.liteGray,
  },
});
