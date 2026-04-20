import { useState, useCallback, useEffect } from 'react';
import { StyleSheet, FlatList, View, DeviceEventEmitter, TouchableOpacity, RefreshControl } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Colors } from '../shared/tokens';
import Search from '../assets/images/search';
import { Dropdown } from '../components/dropdawn'
import { Padding } from '../components/padding';
import { Post } from '../components/post';
import { BASE_URL } from '../shared/tokens';

export function FeedsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [lastId, setLastId] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = async (cursor_id: number | null = null, isRefresh = false) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const feedsResponse = await fetch(`${BASE_URL}/users/feeds?${cursor_id ? `cursor=${cursor_id}` : ''}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (feedsResponse.ok) { 
        const feedsData = await feedsResponse.json(); 
        if (feedsData.length > 0) {
        setPosts(prev => isRefresh ? feedsData : [...prev, ...feedsData]);
        setLastId(feedsData[feedsData.length - 1].post_id);
        } else {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchPosts();

    const updatePostLikesSubscription = DeviceEventEmitter.addListener('update_post_likes', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              is_like: data.is_like,
              likes_count: data.likes_count
            };
          }
          return post;
        })
      );
    });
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
    const updatePostRepostSubscription = DeviceEventEmitter.addListener('update_post_reposts', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              is_repost: data.is_repost,
              reposts_count: data.reposts_count
            };
          }
          return post;
        })
      );
    });
    const updatePostSaveSubscription = DeviceEventEmitter.addListener('update_post_save', (data) => {
      setPosts(prev => 
        prev.map(post => {
          if (post.post_id === data.post_id) {
            return { 
              ...post, 
              is_saved: data.is_saved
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
      updatePostLikesSubscription.remove();
      updatePostReplySubscription.remove();
      updatePostDeleteReplySubscription.remove();
      updatePostRepostSubscription.remove();
      updatePostSaveSubscription.remove();
    };
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    setHasMore(true);
    fetchPosts(null, true);
  }, []);

  const loadMore = useCallback(() => {
    if (hasMore && lastId) {
      fetchPosts(lastId);
    }
  }, [hasMore, lastId]);

  const header = () => {
    return(
    <View style={styles.header}>
      <Dropdown navigation={navigation}/>
      <TouchableOpacity style={styles.searchIcon} onPress={() => {navigation.navigate('search')}} activeOpacity={1}>
        <Search />
      </TouchableOpacity>
    </View>
    );
  };

  return (
    <View style={styles.container}>
      <Padding />
      <FlatList
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20  }}
        style={styles.feedsFlatList}
        data={posts}
        keyExtractor={(item) => item.post_id.toString()}
        renderItem={({ item }) => <Post post={item} navigation={navigation}/>}
        ItemSeparatorComponent={() => <View style={styles.line}/>}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
        onEndReachedThreshold={0.4}
        onEndReached={loadMore}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  feedsFlatList: {
    flex: 1,
  },
  line: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    height: 30,
    backgroundColor: Colors.white,
  },
  menuIcon: {
    paddingRight: 14,
    borderRadius: 12,
  },
  searchIcon: {
    paddingLeft: 14,
    borderRadius: 12,
  },
});
