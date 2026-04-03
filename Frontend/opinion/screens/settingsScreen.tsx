import { useState, useMemo, useRef, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Alert } from 'react-native';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import Lock from '../assets/images/lock';
import Heart from '../assets/images/heart';
import Back from '../assets/images/back';
import Go from '../assets/images/go';
import Bell from '../assets/images/bell';
import Bookmark from '../assets/images/bookmark';
import UserBox from '../assets/images/userBox';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';

export function SettingsScreen({ navigation, route }) {
  const snapPointsFeeds = useMemo(() => ['40%'], []);
  const bottomSheetFeedsRef = useRef<BottomSheetModal>(null);
  const [aboutProfile, setAboutProfile] = useState(null);
  const { privacy } = route.params;

  const renderBackdrop = useCallback((props) => (
    <BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5} 
      pressBehavior="close" 
    />
  ), []);

  const confirmDeleteAccount = () => {
    Alert.alert('Are you sure?', 'Do you really want to delete account?', [
      {
        text: 'Cansel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteAccount();
        }
      }
    ]);
  };

  const logOut = async () => {
    try {
      const refresh_token = await SecureStore.getItemAsync("refresh_token");
      const logOutResponse = await fetch(`${BASE_URL}/auth/log_out`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          refresh_token
        })
      });
      if (logOutResponse.ok) {
        await SecureStore.deleteItemAsync("access_token");
        await SecureStore.deleteItemAsync("refresh_token");
        navigation.replace('signIn');
      }
    } catch (error) {
      console.log(error);
    }
  };

  const deleteAccount = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const deleteAccountResponse = await fetch(`${BASE_URL}/users/delete_account`, {
        method: 'DELETE',
        headers: {'Authorization': `Bearer ${accessToken}`}
      });
      if (deleteAccountResponse.ok) { 
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
        navigation.replace('signIn');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAboutProfile = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const aboutProfileResponse = await fetch(`${BASE_URL}/users/about_profile`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (aboutProfileResponse.ok) { 
        const aboutProfileData = await aboutProfileResponse.json(); 
        setAboutProfile(aboutProfileData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const aboutProfileClick = async () => {
    await fetchAboutProfile();
    bottomSheetFeedsRef.current.present();
  }

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Settings</Text>
      </View>
      <View style={styles.line}/>
      <View style={styles.content}>
        <TouchableOpacity style={styles.iconSetting} onPress={aboutProfileClick} activeOpacity={1}>
          <UserBox />
          <Text style={styles.settingText}>About profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {navigation.navigate('liked')}} activeOpacity={1}>
          <Heart width={29} height={29}/>
          <Text style={styles.settingText}>Liked</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {navigation.navigate('saved')}} activeOpacity={1}>
          <Bookmark width={29} height={29}/>
          <Text style={styles.settingText}>Saved</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {}} activeOpacity={1}>
          <Bell />
          <Text style={styles.settingText}>Notifications</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => navigation.navigate('editProfile')} activeOpacity={1}>
          <View style={styles.privacy}>
            <View style={styles.privacyIconBlock}>
              <Lock />
              <Text style={styles.settingText}>Privacy</Text>
            </View>
            <View style={styles.privacyTextBlock}>
              <Text style={styles.privacyText}>{privacy ? 'Private' : 'Public'}</Text>
              <Go />
            </View>
          </View>
        </TouchableOpacity>
        <View style={styles.line}/>
        <TouchableOpacity style={styles.iconSetting} onPress={confirmDeleteAccount} activeOpacity={1}>
          <Text style={styles.settingBottomtText}>Delete account</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={logOut} activeOpacity={1}>
          <Text style={styles.settingBottomtText}>Log out</Text>
        </TouchableOpacity>
      </View>

      <BottomSheetModal
        ref={bottomSheetFeedsRef}
        snapPoints={snapPointsFeeds}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Text style={styles.bottomContentText}>About profile</Text>
          <View style={styles.bottomContentBlock}>
            <View style={styles.bottomContentFieldAvatar}>
              <View>
                <Text style={styles.bottomContentBlockTextHeader}>Name</Text>
                <Text style={styles.bottomContentBlockText}>{aboutProfile?.name} ({aboutProfile?.user_name})</Text>
              </View>
              <Image source={{uri: `${BASE_URL}${aboutProfile?.avatar_url}`}} style={styles.avatar}/>
            </View>
            <View style={styles.bottomContentField}>
              <Text style={styles.bottomContentBlockTextHeader}>Joined</Text>
              <Text style={styles.timestamp}>
                {new Date(aboutProfile?.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
              </Text>
            </View>
            <View style={styles.bottomContentField}>
              <Text style={styles.bottomContentBlockTextHeader}>Based in</Text>
              <Text style={styles.bottomContentBlockText}>{aboutProfile?.based_in}</Text>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheetModal>

    </View>
  );
}

const styles = StyleSheet.create({
  timestamp: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  bottomContentField: {
    borderColor: Colors.liteGray,
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 10,
  },
  bottomContentFieldAvatar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bottomContentBlockTextHeader: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 5,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 50,
    marginLeft: 14,
  },
  bottomContentBlockText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  bottomContentBlock: {
    padding: 14,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    borderWidth: 1,
    backgroundColor: Colors.liteWhite,
  },
  bottomContentText: {
    textAlign: 'center',
    fontSize: 19,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    marginBottom: 15,
  },
  bottomContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
  },
  sheetBackground: {
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingTop: 4,
    paddingBottom: 9,
  },
  headerIconBack: {
    position: 'absolute',
    left: 2,
    top:-2,
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 19,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  content: {
    paddingHorizontal: 12,
  },
  iconSetting: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingBottom: 5,
    paddingVertical: 15,
  },
  privacy: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  privacyIconBlock: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  privacyTextBlock: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  privacyText: {
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  settingText: {
    fontSize: 14,
    letterSpacing: 0.5,
    marginLeft: 7,
    fontFamily: 'openSansSemiBold',
  },
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  settingBottomtText: {
    fontSize: 14,
    letterSpacing: 0.5,
    marginLeft: 4,
    fontFamily: 'openSansSemiBold',
    color: 'red',
  }
});
