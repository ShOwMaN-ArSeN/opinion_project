import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Vibration, TouchableOpacity, Pressable, Image, Alert, TextInput, FlatList, DeviceEventEmitter, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { Padding } from '../components/padding';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../shared/tokens';
import Back from '../assets/images/back';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import Plain from '../assets/images/plain';
import { BASE_URL } from '../shared/tokens';
import { getSocket } from '../shared/socket';

export function PrivateChatScreen({ navigation, route }) {
  const { chat, recipient, currentUserId } = route.params;
  const [chatId, setChatId] = useState(chat?.chat_id || null);
  const [enterMassege, setEnterMassege] = useState('');
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [messages, setMessages] = useState([]);
  const headerHeight = useHeaderHeight();
  const displayUser = chat?.user || recipient;

  const confirmDeleteMessage = (messageId) => {
    Keyboard.dismiss();
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    Alert.alert('Delete message', 'Are you sure?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteMessage(messageId);
        }
      }
    ]);
  };

  const fetchMessages = async (chat_id) => {
    if (!chat_id) return;
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const messagesResponse = await fetch(`${BASE_URL}/users/chat_messages/${chat_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (messagesResponse.ok) { 
        const messagesData = await messagesResponse.json(); 
        setMessages(messagesData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const newMessage = () => {
    if (!enterMassege.trim()) return;
    const socket = getSocket();
    if (!chatId) {
      socket.emit('newChat', {
        recipient_id: recipient.user_id,
        message_text: enterMassege
      }, (response) => {
        if (response?.chat_id) {
          setChatId(response.chat_id);
          setMessages([response.message]);
        }
      });
    } else {
      socket.emit('sendMessage', {
        chat_id: chat.chat_id,
        message_text: enterMassege
      });
    }
    setEnterMassege('');
    DeviceEventEmitter.emit('update_message');
  };

  const deleteMessage = (messageId) => {
    const socket = getSocket();
    socket.emit('deleteMessage', { message_id: messageId });
    DeviceEventEmitter.emit('update_message');
  };

  useEffect(() => {
    const socket = getSocket();
    if (chatId) {
      fetchMessages(chatId);
      socket.emit('joinChat', chatId);
      socket.on('newMessage', (newMessage) => {
        setMessages((prev) => [newMessage, ...prev]);
      });
      socket.on('messageDeleted', (data) => {
        setMessages((prev) => prev.filter(msg => msg.message_id.toString() !== data.message_id.toString()));
      });
      return () => {
        socket.off('newMessage');
        socket.off('messageDeleted');
      };
    } else {
      setMessages([]);
    }
  }, [chatId]);

  useEffect(() => {
    const showPlain = Keyboard.addListener('keyboardWillShow', () => {
      setKeyboardVisible(true); 
    });
    const hidePlain = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardVisible(false); 
    });
    return () => {
      showPlain.remove();
      hidePlain.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <TouchableOpacity style={styles.touchableProfileLink} activeOpacity={1} onPress={() => {navigation.navigate('visitedProfile', { user_id: displayUser.user_id, fromChat: true })}}>
          <View style={styles.profileLink}>
            <Image source={{uri: `${BASE_URL}${displayUser?.avatar_url}`}} style={styles.profileLinkAvatar}/>
            <View style={styles.profileLinkInfo}>
              <View>
                <Text style={styles.userName}>{displayUser?.user_name}</Text>
                <Text style={styles.name}>{displayUser?.name}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flexOne} keyboardVerticalOffset={headerHeight}>
        <View style={styles.flexOne}>
          <FlatList
            contentContainerStyle={{ flexGrow: 1, paddingTop: 6, paddingBottom: 6 }}
            style={styles.flexOne}
            data={messages}
            keyExtractor={(item) => item.message_id.toString()}
            renderItem={({ item }) => {
              const isMyMessage = item.sender_id.toString() === currentUserId?.toString();
              return (
                <Pressable 
                  onLongPress={() => {
                  if (isMyMessage) {
                    confirmDeleteMessage(item.message_id);
                  }
                }}
                  delayLongPress={400}
                  style={() => [styles.messageContainer, isMyMessage ? styles.myMessage : styles.theirMessage]}
                >
                  <View style={[styles.bubble, isMyMessage ? styles.myBubble : styles.theirBubble]}>
                    <Text style={isMyMessage ? styles.myText : styles.theirText}>
                      {item.message_text}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
            inverted
            showsVerticalScrollIndicator={false}
          />
          <View style={[styles.enterMessage, { paddingBottom: isKeyboardVisible ? 5 : 20 } ]}>
            <View style={styles.sendMessage}>
              <TextInput
                keyboardAppearance="light"
                value={enterMassege}
                onChangeText={setEnterMassege}
                multiline={true}
                style={styles.enterMessageField}
                placeholder="Message..."
                maxLength={100}
                placeholderTextColor={Colors.gray}
              />
              <TouchableOpacity style={styles.plain} onPress={() => newMessage()} activeOpacity={1}>
                {isKeyboardVisible && (
                  <Plain />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  plain: {
    paddingHorizontal: 7,
  },
  messageContainer: {
    width: '100%',
    paddingHorizontal: 12,
    marginVertical: 4,
    flexDirection: 'row',
  },
  myMessage: { 
    justifyContent: 'flex-end' 
  },
  theirMessage: { 
    justifyContent: 'flex-start' 
  },
  bubble: {
    padding: 10,
    borderRadius: 15,
    maxWidth: '75%',
  },
  myBubble: { 
    backgroundColor: Colors.black, 
    borderBottomRightRadius: 2 
  },
  theirBubble: { 
    backgroundColor: Colors.liteBlack, 
    borderBottomLeftRadius: 2 
  },
  myText: { 
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
    letterSpacing: 0.5, 
  },
  theirText: { 
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
    letterSpacing: 0.5, 
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  touchableProfileLink: {
    margin: 'auto'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingBottom: 5,
  },
  headerIconBack: {
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  moreIcon: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12
  },
  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileLinkAvatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 5,
  },
  profileLinkInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  flexOne: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  enterMessage: {
    flexDirection: 'row',
    paddingHorizontal: 13,
    backgroundColor: 'transparent',
  },
  sendMessage: {
    flex: 1,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.liteGray,
    alignItems: 'center',
    paddingRight: 10,
  },
  enterMessageField: {
    backgroundColor: Colors.liteGray,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    minHeight: 42,
    maxHeight: 70,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
    width: '89%',
  },
});
