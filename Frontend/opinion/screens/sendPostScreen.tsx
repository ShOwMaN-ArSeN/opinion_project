import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList, DeviceEventEmitter } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { UserSend } from '../components/userSend';
import { getSocket } from '../shared/socket';

export function SendPostScreen({ navigation, route }) {
  const { post } = route.params;
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState('');

  const selecteUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const send = () => {
    const socket = getSocket();
    socket.emit('sharePost', {
      recipient_ids: selectedUsers,
      post_id: post.post_id
    }, (response) => {
      DeviceEventEmitter.emit('update_message');
    });
    DeviceEventEmitter.emit('new_send', { 
      post_id: post.post_id,
      send_count: post.send_count + selectedUsers.length
    });
    navigation.goBack();
  };

  const fetchFollowing = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followingResponse = await fetch(`${BASE_URL}/users/user_following_send`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followingResponse.ok) { 
        const followingData = await followingResponse.json(); 
        setUsers(followingData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchSearch = async (text) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const searchResponse = await fetch(`${BASE_URL}/users/users_search?search=${text}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        setUsers(searchData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!searchText) {
      fetchFollowing(); 
      return;
    }
    const delay = setTimeout(() => {
      fetchSearch(searchText);
    }, 300); 

    return () => clearTimeout(delay);
  }, [searchText]);

  useEffect(() => {
    fetchFollowing();
  }, []);

  return (
    <View style={styles.container}>
    <Padding />
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
        <Back />
      </TouchableOpacity>
      <TextInput
        autoFocus={true}
        keyboardAppearance="light"
        value={searchText}
        onChangeText={setSearchText}
        style={styles.search}
        placeholder="Search profiles"
        maxLength={30}
        placeholderTextColor={Colors.gray}
      />
      <TouchableOpacity style={[styles.send, selectedUsers.length === 0 && styles.sendDisabled]} activeOpacity={1} onPress={() => selectedUsers.length > 0 && send()} disabled={selectedUsers.length === 0}>
        <Text style={styles.sendText}>Send to</Text>
      </TouchableOpacity>
    </View>
      <FlatList
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        style={styles.usersFlatList}
        data={users}
        keyExtractor={(item) => item.user_id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => selecteUser(item.user_id)} activeOpacity={1}>
            <UserSend user={item} isSelected={selectedUsers.includes(item.user_id)} />
          </TouchableOpacity>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  send: {
    width: '26%',
    backgroundColor: Colors.black,
    borderRadius: 16,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
    letterSpacing: 0.5,
  },
  sendDisabled: {
    width: '26%',
    backgroundColor: Colors.liteBlack,
    borderRadius: 16,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  usersFlatList: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingRight: 12,
    marginBottom: 10,
  },
  headerIconBack: {
    top:-2,
    paddingRight: 3,
    paddingLeft: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.liteGray,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
    marginRight: 5,
  },
});

