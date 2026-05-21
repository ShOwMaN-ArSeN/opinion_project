import { useState, useEffect } from 'react';
import { StyleSheet, Text, DeviceEventEmitter, FlatList, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors } from '../shared/tokens';
import { Post } from '../components/post';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import { useTranslation } from 'react-i18next';
import Back from '../assets/images/back';

export function LikedScreen({ navigation }) {
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true); 

  const fetchLiked = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const likedResponse = await fetch(`${BASE_URL}/users/liked`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (likedResponse.ok) { 
        const likedData = await likedResponse.json(); 
        setPosts(likedData); 
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  useEffect(() => {
    fetchLiked();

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
        <Text style={styles.headerText}>{t('liked')}</Text>
      </View>
      <View style={styles.line}/>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
          style={styles.likedFlatList}
          data={posts}
          keyExtractor={(item) => item.like_id.toString()}
          renderItem={({ item }) => (<Post post={item} navigation={navigation}/>)}
          ItemSeparatorComponent={() => (<View style={styles.lineSeparator}/>)}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>{t('no_liked_yet')}</Text>
            </View>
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
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  likedFlatList: {
    flex: 1,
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
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  lineSeparator: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});
