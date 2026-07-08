import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Alert } from 'react-native';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import Lock from '../assets/images/lock';
import Heart from '../assets/images/heart';
import Back from '../assets/images/back';
import Go from '../assets/images/go';
import Bell from '../assets/images/bell';
import Lng from '../assets/images/lng';
import BlockProfile from '../assets/images/blockProfile';
import Bookmark from '../assets/images/bookmark';
import UserBox from '../assets/images/userBox';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';
import { disconnectSocket } from '../shared/socket';
import { useTranslation } from 'react-i18next';

export function SettingsScreen({ navigation, route }) {
  const { t, i18n } = useTranslation();
  const snapPointsAbout = useMemo(() => ['38%'], []);
  const bottomSheetAboutRef = useRef<BottomSheetModal>(null);
  const { profile } = route.params;
  const { setUserId, setUserToken } = route.params;
  const [currentLng, setCurrentLng] = useState('');

  const changeLng = async (lng) => {
    await i18n.changeLanguage(lng);
    await SecureStore.setItemAsync('user_language', lng);
    setCurrentLng(lng)
  };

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
        text: 'Cancel',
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
      const push_token = await SecureStore.getItemAsync("push_token");
      const refresh_token = await SecureStore.getItemAsync("refresh_token");
      const logOutResponse = await fetch(`${BASE_URL}/auth/log_out`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          refresh_token,
          push_token
        })
      });
      if (logOutResponse.ok) {
        await SecureStore.deleteItemAsync("access_token");
        await SecureStore.deleteItemAsync("refresh_token");
        disconnectSocket();
        setUserId(null); 
        setUserToken(null);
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

  const aboutProfileClick = async () => {
    bottomSheetAboutRef.current.present();
  }

  useEffect(() => {
    const loadSavedLanguage = async () => {
      const savedLanguage = await SecureStore.getItemAsync('user_language');
      if (savedLanguage) {
        setCurrentLng(savedLanguage);
      }
    };
    loadSavedLanguage();
  }, []);

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>{t('settings')}</Text>
      </View>
      <View style={styles.line}/>
      <View style={styles.content}>
        <TouchableOpacity style={styles.iconSetting} onPress={aboutProfileClick} activeOpacity={1}>
          <UserBox />
          <Text style={styles.settingText}>{t('about_profile')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {navigation.navigate('liked')}} activeOpacity={1}>
          <Heart width={29} height={29}/>
          <Text style={styles.settingText}>{t('liked')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {navigation.navigate('saved')}} activeOpacity={1}>
          <Bookmark width={29} height={29}/>
          <Text style={styles.settingText}>{t('saved')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {navigation.navigate('notificationsOptions')}} activeOpacity={1}>
          <Bell />
          <Text style={styles.settingText}>{t('notificationsng')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {navigation.navigate('blocks')}} activeOpacity={1}>
          <BlockProfile width={29} height={29}/>
          <Text style={styles.settingText}>{t('blocks')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => navigation.navigate('editProfile', {profile})} activeOpacity={1}>
          <View style={styles.privacy}>
            <View style={styles.privacyIconBlock}>
              <Lock />
              <Text style={styles.settingText}>{t('privacy')}</Text>
            </View>
            <View style={styles.privacyTextBlock}>
              <Text style={styles.privacyText}>{route.params.profile.is_private ? t('private') : t('public')}</Text>
              <Go />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.iconSettingLng}>
          <View style={styles.iconSetting}>
            <Lng width={29} height={29}/>
            <Text style={styles.settingText}>{t('lng')}</Text>
          </View>
          <View style={styles.lngButton}>
            <TouchableOpacity style={styles.lng} onPress={() => {changeLng('ru')}} activeOpacity={1}>
              <Text style={[styles.settingText, currentLng === 'ru' ? styles.settingText : styles.privacyText]}>Rus</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.lng} onPress={() => {changeLng('en')}} activeOpacity={1}>
              <Text style={[styles.settingText, currentLng === 'en' ? styles.settingText : styles.privacyText]}>Eng</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.line}/>
        <TouchableOpacity style={styles.iconSetting} onPress={confirmDeleteAccount} activeOpacity={1}>
          <Text style={styles.settingBottomtText}>{t('delete_account')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={logOut} activeOpacity={1}>
          <Text style={styles.settingBottomtText}>{t('log_out')}</Text>
        </TouchableOpacity>
      </View>

      <BottomSheetModal
        ref={bottomSheetAboutRef}
        snapPoints={snapPointsAbout}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Text style={styles.bottomContentText}>{t('about_profile')}</Text>
          <View style={styles.bottomContentBlock}>
            <View style={styles.bottomContentFieldAvatar}>
              <View>
                <Text style={styles.bottomContentBlockTextHeader}>{t('name')}</Text>
                <Text style={styles.bottomContentBlockText}>{route.params.profile.name} ({route.params.profile.user_name})</Text>
              </View>
              <Image source={{uri: `${BASE_URL}${route.params.profile.avatar_url}`}} style={styles.avatar}/>
            </View>
            <View style={styles.bottomContentField}>
              <Text style={styles.bottomContentBlockTextHeader}>{t('joined')}</Text>
              <Text style={styles.timestamp}>
                {new Date(route.params.profile.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
              </Text>
            </View>
            <View style={styles.bottomContentField}>
              <Text style={styles.bottomContentBlockTextHeader}>{t('based_in')}</Text>
              <Text style={styles.bottomContentBlockText}>{route.params.profile.based_in}</Text>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  iconSettingLng: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lngButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lng: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 9,
  },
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
    fontSize: 18,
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
    fontSize: 18,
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
