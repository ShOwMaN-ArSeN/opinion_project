import { useState, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, RefreshControl, DeviceEventEmitter, ActivityIndicator } from 'react-native';
import { Colors } from '../shared/tokens';
import Pencile from '../assets/images/pencile';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';
import { Chat } from '../components/chat';
import { ChatsBaner } from '../components/chatsBaner';
import { Padding } from '../components/padding';
import { getSocket } from '../shared/socket';

export function ChatsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [chats, setChats] = useState([]);
  const [isLoading, setIsLoading] = useState(true); 

  const fetchChats = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const chatsResponse = await fetch(`${BASE_URL}/users/user_chats`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (chatsResponse.ok) { 
        const chatsData = await chatsResponse.json(); 
        setChats(chatsData); 
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    fetchChats();
  }, []);

  useEffect(() => {
    fetchChats();
    const socket = getSocket();
  
    const globalNewMessage = () => {
      fetchChats();
    };

    socket.on('newMessage', globalNewMessage);
    socket.on('messageDeleted', globalNewMessage);
    const updateMessageSubscription = DeviceEventEmitter.addListener('update_message', () => {
      fetchChats();
    });
    const blockSubscription = DeviceEventEmitter.addListener('block', () => {
      fetchChats();
    });
    return () => {
      socket.off('newMessage', globalNewMessage);
      socket.off('messageDeleted', globalNewMessage);
      blockSubscription.remove();
      updateMessageSubscription.remove();
    };
  }, [])

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <Text style={styles.messagesText}>Messages</Text>
        <TouchableOpacity style={styles.pencilIcon} onPress={() => {navigation.navigate('newMessage')}} activeOpacity={1}>
          <Pencile />
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
      <FlatList
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        style={styles.chatsFlatList}
        data={chats}
        keyExtractor={(item) => item.chat_id.toString()}
        renderItem={({ item }) => (<Chat chat={item} navigation={navigation}/>)}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <ChatsBaner navigation={navigation}/>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
      />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  chatsFlatList: {
    flex: 1,
  },
  empty: {
    flex: 1, 
    alignItems: 'center', 
    marginTop: 50,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  messagesText: {
    fontSize: 27,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  pencilIcon: {
    paddingVertical: 5,
    borderRadius: 12,
  },
});

