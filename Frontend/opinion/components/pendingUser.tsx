import { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image, DeviceEventEmitter } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';

export function PendingUser({ navigation, user }) {
  const [isAccepted, setIsAccepted] = useState(false);

  const accept = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const acceptResponse = await fetch(`${BASE_URL}/users/accept/${user?.user_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (acceptResponse.ok) { 
        setIsAccepted(true);
        DeviceEventEmitter.emit('new_followers');
      }
    } catch (error) {
      console.error(error);
    }
  };

  return(
    <View style={styles.user}>
      <TouchableOpacity style={styles.userClick} onPress={() => {navigation.navigate('visitedProfile', { user_id: user?.user_id })}} activeOpacity={1}>
        <Image source={{uri: `${BASE_URL}${user?.avatar_url}`}} style={styles.avatar}/>
        <View>
          <Text style={styles.userNameText}>{user?.user_name}</Text>
          <Text style={styles.nameText}>{user?.name}</Text>
        </View>
      </TouchableOpacity>
      {isAccepted ? (
        <TouchableOpacity style={styles.buttonUserAcceptTrue} onPress={() => {}} activeOpacity={1}>
          <Text style={styles.buttonUserTextAccept}>Accept</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.buttonUserAccept} onPress={() => accept()} activeOpacity={1}>
          <Text style={styles.buttonUserTextAccept}>Accept</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  user: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  userClick: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 50,
    marginHorizontal: 8,
  },
  nameText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  userNameText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  buttonUserAccept: {
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 110,
    height: 36,
    marginRight: 8,
  },
  buttonUserAcceptTrue: {
    backgroundColor: Colors.liteBlack,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 110,
    height: 36,
    marginRight: 8,
  },
  buttonUserTextAccept: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
  },
});
