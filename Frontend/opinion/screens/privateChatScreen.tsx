import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Vibration, TouchableOpacity, Pressable, Image, Alert, TextInput, FlatList, DeviceEventEmitter, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import Back from '../assets/images/back';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import Plain from '../assets/images/plain';
import { BASE_URL } from '../shared/tokens';
import { getSocket } from '../shared/socket';
import { useVideoPlayer, VideoView } from 'expo-video';
import Replies from '../assets/images/replies';
import Reposts from '../assets/images/reposts';
import Send from '../assets/images/send';
import Heart from '../assets/images/heart';
import HeartRed from '../assets/images/heartRed';
import Unrepost from '../assets/images/unrepost';

const PostMediaItem = ({ media, isSingle  }) => {
  const uri = `${BASE_URL}${media.media_url}`;

  const getMediaSize = () => {
    if (isSingle) {
      const aspectRatio = media.width / media.height;
      return { 
        width: '100%' as const, 
        aspectRatio: aspectRatio,
        maxHeight: 430
      };
    }
    const SCALE = 0.6; 
    const screenWidth = 240;
    const maxHeight = 280;
    const aspectRatio = media.width / media.height;

    let finalWidth = screenWidth;
    let finalHeight = screenWidth / aspectRatio;

    if (finalHeight > maxHeight) {
      finalHeight = maxHeight;
      finalWidth = maxHeight * aspectRatio;
    }
    return { width: finalWidth * SCALE, height: finalHeight * SCALE };
  };

  const size = getMediaSize();
  
  const player = useVideoPlayer(uri, (player) => {
    player.loop = true;
    player.pause();
  });

  return (
    <View style={{ borderRadius: 15, overflow: 'hidden', marginRight: isSingle ? 0 : 8, backgroundColor: '#000', ...size }}>
      {media.media_type === 'video' ? (
        <VideoView
          player={player}
          style={{ width: '100%', height: '100%' }}
          nativeControls={false} 
        />
      ) : (
        <Image 
          source={{ uri }} 
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
        />
      )}
    </View>
  );
};

export function PrivateChatScreen({ navigation, route }) {
  const { chat, recipient, currentUserId } = route.params;
  const [chatId, setChatId] = useState(chat?.chat_id || null);
  const [enterMassege, setEnterMassege] = useState('');
  const [currentChat, setCurrentChat] = useState(chat);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [messages, setMessages] = useState([]);
  const headerHeight = useHeaderHeight();
  const displayUser = chat?.user || recipient;
  const isBlocked = currentChat?.is_blocked || false;
  const isBlockedMe = currentChat?.is_blocked_me || false;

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

  const refreshChatState = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const refreshChatResponse = await fetch(`${BASE_URL}/users/user_chats`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      
      if (refreshChatResponse.ok) {
        const allChats = await refreshChatResponse.json();
        const updatedChatState = allChats.find(c => c.chat_id === chat.chat_id);
        if (updatedChatState) {
          setCurrentChat(updatedChatState);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const read = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const senderId = displayUser?.user_id;
      const readResponse = await fetch(`${BASE_URL}/notification/read_message_notifications/${senderId}`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      if (readResponse.ok) {
        const readData = await readResponse.json(); 
        DeviceEventEmitter.emit('update_message');
        if (readData.allRead) {
          DeviceEventEmitter.emit('read', { allRead: true });
        } 
      }
    } catch (error) {
      console.error(error);
    }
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
        chat_id: chatId,
        message_text: enterMassege
      });
    }
    setEnterMassege('');
  };

  const deleteMessage = (messageId) => {
    const messageToDelete = messages.find(msg => msg.message_id === messageId);
    const socket = getSocket();
    socket.emit('deleteMessage', { message_id: messageId });
    const postId = messageToDelete?.post?.post_id;
    if (postId) {
      DeviceEventEmitter.emit('delete_send', { post_id: postId });
    }
  };

  useEffect(() => {
    if (chat?.is_unread === true) {
      read();
    }
    const socket = getSocket();
    const handleNewMessage = (msg) => {
      setMessages((prev) => {
        if (prev.some(m => m.message_id === msg.message_id)) return prev;
        return [msg, ...prev];
      });
      DeviceEventEmitter.emit('update_message');
    };
    socket.on('newMessage', handleNewMessage);
    socket.on('messageDeleted', (data) => {
      setMessages((prev) => prev.filter(msg => msg.message_id.toString() !== data.message_id.toString()));
      DeviceEventEmitter.emit('update_message');
      
    });
    if (chatId) {
      fetchMessages(chatId);
      socket.emit('joinChat', chatId);
    }
    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('messageDeleted');
    };
  }, [chatId]);

  useEffect(() => {
    const showPlain = Keyboard.addListener('keyboardWillShow', () => {
      setKeyboardVisible(true); 
    });
    const hidePlain = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardVisible(false); 
    });
    const blockSubscription = DeviceEventEmitter.addListener('block', () => {
      refreshChatState();
    });

    const updatePostLikesSubscription = DeviceEventEmitter.addListener('update_post_likes', (data) => {
      setMessages(prev => 
        prev.map(message => {
          if (message.send_post_id === data.post_id) {
            return { 
              ...message, 
              post: {
                ...message.post,
                is_like: data.is_like,
                likes_count: data.likes_count
              }
            };
          }
          return message;
        })
      );
    });
    const updatePostReplySubscription = DeviceEventEmitter.addListener('new_reply', (data) => {
      setMessages(prev => 
        prev.map(message => {
          if (message.send_post_id === data.post_id) {
            return { 
              ...message, 
              post: { ...message.post, replies_count: data.replies_count } // ВАЖНО: обновляем внутри post
            };
          }
          return message;
        })
      );
    });
    const updatePostDeleteReplySubscription = DeviceEventEmitter.addListener('delete_reply', (data) => {
      setMessages(prev => 
        prev.map(message => {
          if (message.send_post_id === data.post_id) {
            return { 
              ...message, 
              post: { ...message.post, replies_count: (message.post?.replies_count || 1) - 1 }
            };
          }
          return message;
        })
      );
    });
    const updatePostRepostSubscription = DeviceEventEmitter.addListener('update_post_reposts', (data) => {
      setMessages(prev => 
        prev.map(message => {
          if (message.send_post_id === data.post_id) {
            return { 
              ...message, 
              post: { 
                ...message.post, 
                is_repost: data.is_repost, 
                reposts_count: data.reposts_count 
              }
            };
          }
          return message;
        })
      );
    });
    const updatePostSendSubscription = DeviceEventEmitter.addListener('new_send', (data) => {
      setMessages(prev => 
        prev.map(message => {
          if (message.send_post_id === data.post_id) {
            return { 
              ...message, 
              post: { ...message.post, send_count: data.send_count }
            };
          }
          return message;
        })
      );
    });
    const updatePostDeleteSendSubscription = DeviceEventEmitter.addListener('delete_send', (data) => {
      setMessages(prev => 
        prev.map(message => {
          if (message.send_post_id === data.post_id) {
            return { 
              ...message, 
              post: { ...message.post, send_count: (message.post?.send_count || 1) - 1 }
            };
          }
          return message;
        })
      );
    });

    return () => {
      blockSubscription.remove();
      showPlain.remove();
      hidePlain.remove();

      updatePostSendSubscription.remove();
      updatePostDeleteSendSubscription.remove();
      updatePostLikesSubscription.remove();
      updatePostReplySubscription.remove();
      updatePostDeleteReplySubscription.remove();
      updatePostRepostSubscription.remove();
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
            <View style={styles.profileLinkInfo}>
              <Text style={styles.userName}>{displayUser?.user_name}</Text>
              <Text style={styles.name}>{displayUser?.name}</Text>
            </View>
          </View>
        </TouchableOpacity>
        <Image source={{uri: `${BASE_URL}${displayUser?.avatar_url}`}} style={styles.profileLinkAvatar}/>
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
              if (item.send_post_id) {
                return (
                  <TouchableOpacity activeOpacity={1} onPress={() => navigation.push('reply', { post: item.post })} style={[styles.postMessageContainer, isMyMessage ? styles.myMessage : styles.theirMessage]}
                    onLongPress={() => {
                      if (isMyMessage) {
                        confirmDeleteMessage(item.message_id);
                      }
                    }}
                    delayLongPress={400}
                  >
                    <View style={styles.postCard}>
                      <View style={styles.postCardHeader}>
                        <Image source={{ uri: `${BASE_URL}${item.post?.users?.avatar_url}` }} style={styles.postAuthorAvatar} />
                        <View>
                          <Text style={styles.postAuthorName}>{item.post?.users?.user_name}</Text>
                          <Text style={styles.postDate}>
                            {new Date(item.post?.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
                          </Text>
                        </View>
                      </View>
                      {item.post?.content && (
                        <Text style={styles.postContentPreview} numberOfLines={2}>
                          {item.post.content}
                        </Text>
                      )}
                      {item.post?.media?.length > 0 && (
                          <View style={{ marginTop: 6, width: '100%' }}>
                            <PostMediaItem media={item.post.media[0]} isSingle={true} />
                          </View>
                        )
                      }
                      <View style={styles.activity}>
                        <View style={styles.activityLine}>
                          {item.post?.is_like ? (
                          <HeartRed width={21} height={21} />
                          ) : (
                            <Heart width={21} height={21} />
                          )}
                          <Text style={styles.bottomIconText}>{item.post?.likes_count}</Text>
                        </View>
                        <View style={styles.activityLine}>
                          <Replies width={20} height={20}/>
                          <Text style={styles.bottomIconText}>{item.post?.replies_count}</Text>
                        </View>
                        <View style={styles.activityLine}>
                          {item.post?.is_repost ? (
                            <Unrepost width={20} height={20} />
                          ) : (
                            <Reposts width={20} height={20}/>
                          )}
                          <Text style={styles.bottomIconText}>{item.post?.reposts_count}</Text>
                        </View>
                        <View style={styles.activityLine}>
                          <Send width={21} height={21}/>
                          <Text style={styles.bottomIconText}>{item.post?.send_count}</Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }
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
                    <Text style={isMyMessage ? styles.myText : styles.theirText}>{item.message_text}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
            inverted
            showsVerticalScrollIndicator={false}
          />
          {!isBlockedMe && !isBlocked ? (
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
          ) : 
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {isBlocked ? `You blocked ${displayUser?.user_name}` 
                : `${displayUser?.user_name} blocked you`}
              </Text>
              <Text style={styles.emptyTextGray}>
                {isBlocked ? "You can't message this profile unless you unblock them." 
                : `You can't message this profile.`}
              </Text>
            </View>
          }
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  activityLine: {
    flexDirection: 'row',
    gap: 3,
    alignContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  bottomIconText: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  activity: {
    flexDirection: 'row',
    gap: 15,
  },
  emptyTextGray: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 5,
  },
  empty: {
    alignItems: 'center', 
    marginBottom: 24,
    borderTopColor: Colors.liteGray,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  postMessageContainer: {
    width: '100%',
    paddingHorizontal: 12,
    marginVertical: 4,
    flexDirection: 'row',
    },
  postCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 10,
    maxWidth: '60%',
    borderColor: Colors.liteGray,
    borderWidth: 1,
  },
  postCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postAuthorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 7,
  },
  postAuthorName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  postDate: {
    fontSize: 11,
    fontFamily: 'openSansSemiBold',
    color: Colors.liteBlack,
  },
  postContentPreview: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
    marginTop: 6,
  },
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
    backgroundColor: Colors.gray,
  },
  theirBubble: { 
    backgroundColor: Colors.liteGray,
  },
  myText: { 
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5, 
  },
  theirText: { 
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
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
    alignItems: 'center',
  },
  profileLinkAvatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 5,
  },
  profileLinkInfo: {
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
