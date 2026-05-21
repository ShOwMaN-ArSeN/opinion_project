import { StatusBar } from 'expo-status-bar';
import { useState, createContext, useCallback, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Platform, Vibration, Text, DeviceEventEmitter } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font'
import { Colors } from './shared/tokens';
import { SignInScreen } from './screens/signInScreen';
import { SignUpScreen } from './screens/signUpScreen';
import { FeedsScreen } from './screens/feedsScreen';
import { VisitedFollowsScreen } from './screens/visitedFollowsScreen';
import { UserProfileScreen } from './screens/userProfileScreen';
import { VisitedProfileScreen } from './screens/visitedProfileScreen';
import { ChatsScreen } from './screens/chatsScreen';
import { LikedScreen } from './screens/likedScreen';
import { NewPasswordScreen } from './screens/newPasswordScreen';
import { SavedScreen } from './screens/savedScreen';
import { ForgotPasswordScreen } from './screens/forgotPasswordScreen';
import { ReplyScreen } from './screens/replyScreen';
import { FollowingScreen } from './screens/followingScreen';
import { PrivateChatScreen } from './screens/privateChatScreen';
import { SettingsScreen } from './screens/settingsScreen';
import { EditProfileScreen } from './screens/editProfileScreen';
import { ConfirmResetScreen } from './screens/confirmResetScreen';
import { NewMessageScreen } from './screens/newMessageScreen';
import { SearchScreen } from './screens/searchScreen';
import { NotificationsScreen } from './screens/notificationsScreem'
import { SearchUserScreen } from './screens/searchUserScreen';
import { SendPostScreen } from './screens/sendPostScreen';
import { FollowsScreen } from './screens/followsScreen';
import { SearchPostsScreen } from './screens/searchPostsScreen';
import { BlockUsersScreen } from './screens/blocksUsersScreen';
import { NotificationsOptionsScreen } from './screens/notificationsOptionScreen';
import { Create } from './components/create';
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
import { initiateSocketConnection } from './shared/socket';
import { disconnectSocket } from './shared/socket';
import { getSocket } from './shared/socket';
import './shared/i18n';

const originalWarn = console.warn;
console.warn = (...args) => {
  const message = args.join(' ');
  if (
    message.includes('[Reanimated] Reading from `value`') || 
    message.includes('expo-av') ||
    message.includes('Non-serializable values were found in the navigation state') ||
    message.includes('SafeAreaView has been deprecated and will be removed in a future release')
  ) {
    return;
  }
  originalWarn(...args);
};

SplashScreen.preventAutoHideAsync();
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CustomTabBar({ state, navigation }) {
  const [createVisible, setCreateVisible] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({ messages: 0 })

  const Count = ({ count }) => {
    if (!count || count <= 0) return null;
    return (
      <View style={styles.count}>
        <Text style={styles.countText}>1</Text>
      </View>
    );
  };

  const unread = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const unreadResponse = await fetch(`${BASE_URL}/notification/unread`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (unreadResponse.ok) { 
        const unreadData = await unreadResponse.json(); 
        setUnreadCounts({ messages: unreadData.messages });
      }
    } catch (error) {
      console.error(error);
    } 
  };

  const addPost = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      Vibration.vibrate(50);
    }
    setCreateVisible(true);
  };

  const currentIndex = state.index;

  useEffect(() => {
    unread();
    const socket = getSocket();
    const updateUnread = () => unread();
    socket.on('newMessage', updateUnread);
    const updateUnreadSubscription = DeviceEventEmitter.addListener('read', (data) => {
      if (data.allRead) {
        setUnreadCounts(prev => ({ ...prev, messages: 0 }));
      }
    });
    return () => {
      socket.off('newMessage', updateUnread);
      updateUnreadSubscription.remove();
    }
  }, []);

  return (
    <View style={styles.bottomBar}>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('feeds')}>
        <Feeds fill={currentIndex === 0 ? "#000" : "#ffffff"} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('notifications')}>
        <Notifications fill={currentIndex === 1 ? "#000" : "#ffffff"} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.plusBackground} onPress={addPost} activeOpacity={1}>
        <Plus />
      </TouchableOpacity>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('chats')}>
        <Chats fill={currentIndex === 2 ? "#000" : "#ffffff"} stroke={currentIndex === 2 ? "#ffffff" : "#000"}/>
        <Count count={unreadCounts.messages} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.bottomIcon} onPress={() => navigation.jumpTo('profile')}>
        <Profile fill={currentIndex === 3 ? "#000" : "#ffffff"} />
      </TouchableOpacity>

      <Create visible={createVisible} onClose={() => setCreateVisible(false)} />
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
        lazy: true,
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
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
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
            const dataVerifyUser = await verifyUser.json();
            setUserToken(accessToken);
            setUserId(dataVerifyUser.user_id);
            initiateSocketConnection(accessToken);
          } else {
            const refresh = await fetch(`${BASE_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh_token: refreshToken }),
            });

            if (refresh.ok) {
              const dataRefreshUser = await refresh.json();
              await SecureStore.setItemAsync('access_token', dataRefreshUser.access_token);
              await SecureStore.setItemAsync('refresh_token', dataRefreshUser.refresh_token);
              setUserToken(dataRefreshUser.access_token);
              setUserId(dataRefreshUser.user_id);
              initiateSocketConnection(dataRefreshUser.access_token);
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
    return () => disconnectSocket(); 
  }, []);

  if (!fontsLoaded || isLoading) {
    return null;
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <NavigationContainer>
        <BottomSheetModalProvider>
          <Stack.Navigator id="mainStack" initialRouteName={userToken ? "bottom" : "signIn"} screenOptions={{headerShown: false}}>
            <Stack.Screen name="signIn" initialParams={{ setUserToken: setUserToken, setUserId: setUserId }} component={SignInScreen} options={{animation: 'slide_from_left', animationDuration: 700}} />
            <Stack.Screen name="signUp" component={SignUpScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="reset" component={ForgotPasswordScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="confirmReset" component={ConfirmResetScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="newPassword" component={NewPasswordScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="bottom" component={BottomStack} options={{animation: 'none'}}/>
            <Stack.Screen name="privateChat" initialParams={{ currentUserId: userId }} component={PrivateChatScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="settings" initialParams={{ setUserToken: setUserToken, setUserId: setUserId }} component={SettingsScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="editProfile" component={EditProfileScreen} options={{animation: 'slide_from_right', animationDuration: 700}}/>
            <Stack.Screen name="newMessage" initialParams={{ currentUserId: userId }} component={NewMessageScreen} options={{animation: 'none'}}/> 
            <Stack.Screen name="liked" component={LikedScreen} options={{animation: 'slide_from_right', animationDuration: 700}} /> 
            <Stack.Screen name="saved" component={SavedScreen} options={{animation: 'slide_from_right', animationDuration: 700}} /> 
            <Stack.Screen name="following" component={FollowingScreen} options={{animation: 'slide_from_right', animationDuration: 700}} /> 
            <Stack.Screen name="searchUser" component={SearchUserScreen} options={{animation: 'none'}} />
            <Stack.Screen name="sendPost" component={SendPostScreen} options={{animation: 'none'}} />
            <Stack.Screen name="searchPosts" component={SearchPostsScreen} options={{animation: 'none'}} />
            <Stack.Screen name="search" component={SearchScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="visitedProfile" initialParams={{ currentUserId: userId }} component={VisitedProfileScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="follows" component={FollowsScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="visitedFollows" component={VisitedFollowsScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="reply" initialParams={{ currentUserId: userId }} component={ReplyScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="blocks" component={BlockUsersScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
            <Stack.Screen name="notificationsOptions" component={NotificationsOptionsScreen} options={{animation: 'slide_from_right', animationDuration: 700}} />
          </Stack.Navigator>
        </BottomSheetModalProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  count: {
    position: 'absolute',
    right: 8,
    top: 3,
    backgroundColor: 'red',
    borderRadius: 20,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    marginLeft: 0.5,
    fontSize: 11,
    fontFamily: 'openSansBold',
    color: Colors.white,
    letterSpacing: 0.5,
  },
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
