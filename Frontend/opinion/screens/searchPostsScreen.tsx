import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, DeviceEventEmitter, View, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Post } from '../components/post';

export function SearchPostsScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [searchText, setSearchText] = useState('');

  const fetchSearch = async (text) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const searchResponse = await fetch(`${BASE_URL}/users/posts_search?search=${text}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        setPosts(searchData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!searchText) return; 
    const delay = setTimeout(() => {
      fetchSearch(searchText);
    }, 300);

    return () => clearTimeout(delay);
  }, [searchText]);

  useEffect(() => {
    const updatePostReplySubscription = DeviceEventEmitter.addListener('new_reply', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              replies_count: data.replies_count
            };
          }
          return post;
        })
      );
    });
    const updatePostDeleteReplySubscription = DeviceEventEmitter.addListener('delete_reply', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              replies_count: post.replies_count - 1
            };
          }
          return post;
        })
      );
    });
    const updatePostSendSubscription = DeviceEventEmitter.addListener('new_send', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              send_count: data.send_count
            };
          }
          return post;
        })
      );
    });
    const updatePostDeleteSendSubscription = DeviceEventEmitter.addListener('delete_send', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              send_count: post.send_count - 1
            };
          }
          return post;
        })
      );
    });

    return () => {
      updatePostSendSubscription.remove();
      updatePostDeleteSendSubscription.remove();
      updatePostReplySubscription.remove();
      updatePostDeleteReplySubscription.remove();
    };
  }, [])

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
        placeholder="Search post"
        maxLength={30}
        placeholderTextColor={Colors.gray}
      />
    </View>
      <FlatList
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        style={styles.usersFlatList}
        data={posts}
        keyExtractor={(item) => item.post_id.toString()}
        renderItem={({ item }) => (<Post post={item} navigation={navigation}/>)}
        showsVerticalScrollIndicator={false}
       />
    </View>
  );
}

const styles = StyleSheet.create({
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
  },
});

