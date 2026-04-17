import { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';

export function User({ navigation, user }) {
  const [isFollowing, setIsFollowing] = useState(user?.is_following);

  const follow = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followingResponse = await fetch(`${BASE_URL}/users/follow/${user?.user_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followingResponse.ok) { 
        setIsFollowing(!isFollowing);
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
      {isFollowing ? (
        <TouchableOpacity style={styles.buttonUserUnfollow} onPress={() => follow()} activeOpacity={1}>
          <Text style={styles.buttonUserTextUnfollow}>Unfollow</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.buttonUserFollow} onPress={() => follow()} activeOpacity={1}>
          <Text style={styles.buttonUserTextFollow}>Follow</Text>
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
    width: 45,
    height: 45,
    borderRadius: 50,
    marginHorizontal: 8,
  },
  nameText: {
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  userNameText: {
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  buttonUserFollow: {
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 110,
    height: 36,
    marginRight: 8,
  },
  buttonUserUnfollow: {
    backgroundColor: Colors.liteGray,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 110,
    height: 36,
    marginRight: 8,
  },
  buttonUserTextFollow: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
  },
  buttonUserTextUnfollow: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
  },
});
