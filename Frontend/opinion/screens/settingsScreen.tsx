import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import Lock from '../assets/images/lock';
import Back from '../assets/images/back';
import Bell from '../assets/images/bell';
import Bookmark from '../assets/images/bookmark';
import UserBox from '../assets/images/userBox';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';

export function SettingsScreen({ navigation }) {
  const logOut = async () => {
    try {
      const refresh_token = await SecureStore.getItemAsync("refresh_token");
      const res = await fetch(`${BASE_URL}/auth/log_out`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          refresh_token
        })
      });
      if (res.ok) {
        await SecureStore.deleteItemAsync("access_token");
        await SecureStore.deleteItemAsync("refresh_token");
        navigation.replace('signIn')
      }
    } catch (error) {
      console.log(error);
    }
  };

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
        <TouchableOpacity style={styles.iconSetting} onPress={() => {}} activeOpacity={1}>
          <UserBox />
          <Text style={styles.settingText}>Account status</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {}} activeOpacity={1}>
          <Bell />
          <Text style={styles.settingText}>Nitifications</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {}} activeOpacity={1}>
          <Bookmark />
          <Text style={styles.settingText}>Saved</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {}} activeOpacity={1}>
          <Lock />
          <Text style={styles.settingText}>Privacy</Text>
        </TouchableOpacity>
        <View style={styles.line}/>
        <TouchableOpacity style={styles.iconSetting} onPress={() => {}} activeOpacity={1}>
          <Text style={styles.settingBottomtText}>Delete account</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconSetting} onPress={logOut} activeOpacity={1}>
          <Text style={styles.settingBottomtText}>Log out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 21,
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
