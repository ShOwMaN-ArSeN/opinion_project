import { useState, useEffect, useMemo, useRef, useCallback} from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity, DeviceEventEmitter, Linking, ActivityIndicator } from 'react-native';
import { Colors } from '../shared/tokens';
import SideMenu from '../assets/images/sideMenu';
import Search from '../assets/images/search';
import { ProfileButton } from '../components/profileButton';
import { Edit } from '../components/edit';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import { BASE_URL } from '../shared/tokens';
import { UserPost } from '../components/userPost';
import { Post } from '../components/post';
import { UserReply } from '../components/userReply';
import QRCode from 'react-native-qrcode-svg';
import { useTranslation } from 'react-i18next';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';

export function UserProfileScreen({ navigation }) {
  const { t } = useTranslation();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [replies, setReplies] = useState([]);
  const [reposts, setReposts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [editVisible, setEditVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true); 
  const snapPointsShare = useMemo(() => ['40'], []);
  const bottomSheetShareRef = useRef<BottomSheetModal>(null);

  const renderBackdrop = useCallback((props) => (
    <BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5} 
      pressBehavior="close" 
    />
  ), []);

  const openLink = async () => {
    if (!profile?.link) return;
    await Linking.openURL(profile?.link);
  };

  const fetchUserProfile = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userProfileResponse = await fetch(`${BASE_URL}/users/profile`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userProfileResponse.ok) { 
        const userProfileData = await userProfileResponse.json(); 
        setProfile(userProfileData); 
      }
    } catch (error) {
      console.error( error);
    } 
  };

  const fetchPosts = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userPostsResponse = await fetch(`${BASE_URL}/users/user_posts`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userPostsResponse.ok) { 
        const userPostsData = await userPostsResponse.json(); 
        setPosts(userPostsData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReplies = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userRepliesResponse = await fetch(`${BASE_URL}/users/user_replies`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userRepliesResponse.ok) { 
        const userRepliesData = await userRepliesResponse.json(); 
        setReplies(userRepliesData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReposts = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userRepostsResponse = await fetch(`${BASE_URL}/users/user_reposts`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userRepostsResponse.ok) { 
        const userRepostsData = await userRepostsResponse.json();
        setReposts(userRepostsData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFullProfile = async () => {
    try {
      await fetchUserProfile();
      await fetchPosts();
      await fetchReplies();
      await fetchReposts();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  useEffect(() => {
    fetchFullProfile();

    const blockSubscription = DeviceEventEmitter.addListener('block', () => {
      fetchUserProfile();
    });

    const editPostSubscription = DeviceEventEmitter.addListener('edit_post', () => {
      fetchPosts();
      fetchReplies();
      fetchReposts();
    });
    const deletePostSubscription = DeviceEventEmitter.addListener('delete_post', () => {
      fetchPosts();
      fetchReplies();
      fetchReposts();
    });
    const editProfileSubscription = DeviceEventEmitter.addListener('edit_profile', () => {
      fetchUserProfile();
      fetchPosts();
      fetchReplies();
      fetchReposts();
    });
    const editProfileAvatarSubscription = DeviceEventEmitter.addListener('edit_profile_avatar', () => {
      fetchUserProfile();
      fetchPosts();
      fetchReplies();
      fetchReposts();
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
      setReplies(prev => 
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
      setReposts(prev => 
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
      setReplies(prev => 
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
      setReposts(prev => 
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
    const newPostSubscription = DeviceEventEmitter.addListener('post_created', () => {
      fetchPosts();
    });
    const newPostReplySubscription = DeviceEventEmitter.addListener('new_post_reply', () => {
      fetchReplies();
    });
    const newPostRepostSubscription = DeviceEventEmitter.addListener('new_post_repost', (data) => {
      if (data.is_repost === true) {
        fetchReposts();
      } else {
        const updateItem = (item) => {
          if (item.post_id === data.post.post_id) {
            return { ...item, is_repost: false, reposts_count: item.reposts_count - 1 };
          }
          return item;
        };
        setReposts(prev => prev.map(updateItem));
      }
    });
    const newFollowersSubscription = DeviceEventEmitter.addListener('new_followers', () => {
      fetchUserProfile();
    });
    const updatePostLikesSubscription = DeviceEventEmitter.addListener('update_post_likes', (data) => {
      const updateItem = (item) => {
        if (item.post_id === data.post_id) {
          return { ...item, is_like: data.is_like, likes_count: data.likes_count };
        }
        if (item.posts_posts_parent_idToposts && item.posts_posts_parent_idToposts.post_id === data.post_id) {
          return {
            ...item,
            posts_posts_parent_idToposts: {
              ...item.posts_posts_parent_idToposts,
              is_like: data.is_like,
              likes_count: data.likes_count
            }
          };
        }
        return item;
      };
      setPosts(prev => prev.map(updateItem));
      setReplies(prev => prev.map(updateItem));
      setReposts(prev => prev.map(updateItem));
    });
    const updatePostRepostSubscription = DeviceEventEmitter.addListener('update_post_reposts', (data) => {
      const updateItem = (item) => {
        if (item.post_id === data.post_id) {
          return { 
            ...item, 
            is_repost: data.is_repost, 
            reposts_count: data.reposts_count 
          };
        }
        if (item.posts_posts_parent_idToposts && item.posts_posts_parent_idToposts.post_id === data.post_id) {
          return {
            ...item,
            posts_posts_parent_idToposts: {
              ...item.posts_posts_parent_idToposts,
              is_repost: data.is_repost,
              reposts_count: data.reposts_count
            }
          };
        }
        return item;
      };
      setPosts(prev => prev.map(updateItem));
      setReplies(prev => prev.map(updateItem));
    });
    const updatePostSaveSubscription = DeviceEventEmitter.addListener('update_post_save', (data) => {
      const updateItem = (item) => {
        if (item.post_id === data.post_id) {
          return { ...item, is_saved: data.is_saved };
        }
        if (item.posts_posts_parent_idToposts && item.posts_posts_parent_idToposts.post_id === data.post_id) {
          return {
            ...item,
            posts_posts_parent_idToposts: {
              ...item.posts_posts_parent_idToposts,
              is_saved: data.is_saved
            }
          };
        }
        return item;
      };
      setPosts(prev => prev.map(updateItem));
      setReplies(prev => prev.map(updateItem));
      setReposts(prev => prev.map(updateItem));
    });
    const updatePostSendSubscription = DeviceEventEmitter.addListener('new_send', (data) => {
      const updateLogic = (post) => {
        if (post.post_id === data.post_id) {
          return { ...post, send_count: data.send_count };
        }
        if (post.posts_posts_parent_idToposts && post.posts_posts_parent_idToposts.post_id === data.post_id) {
          return {
            ...post,
            posts_posts_parent_idToposts: {
              ...post.posts_posts_parent_idToposts,
              send_count: data.send_count
            }
          };
        }
        return post;
      };

      setPosts(prev => prev.map(updateLogic));
      setReplies(prev => prev.map(updateLogic));
      setReposts(prev => prev.map(updateLogic));
    });
    const updatePostDeleteSendSubscription = DeviceEventEmitter.addListener('delete_send', (data) => {
      const deleteLogic = (post) => {
        if (post.post_id === data.post_id) {
          return { ...post, send_count: post.send_count - 1 };
        }
        if (post.posts_posts_parent_idToposts && post.posts_posts_parent_idToposts.post_id === data.post_id) {
          return {
            ...post,
            posts_posts_parent_idToposts: {
              ...post.posts_posts_parent_idToposts,
              send_count: post.posts_posts_parent_idToposts.send_count - 1
            }
          };
        }
        return post;
      };

      setPosts(prev => prev.map(deleteLogic));
      setReplies(prev => prev.map(deleteLogic));
      setReposts(prev => prev.map(deleteLogic));
    });

    return () => {
      blockSubscription.remove();
      updatePostSendSubscription.remove();
      updatePostDeleteSendSubscription.remove();
      editPostSubscription.remove();
      deletePostSubscription.remove();
      newPostSubscription.remove();
      newPostReplySubscription.remove();
      updatePostReplySubscription.remove();
      updatePostDeleteReplySubscription.remove();
      newPostRepostSubscription.remove();
      newFollowersSubscription.remove();
      editProfileAvatarSubscription.remove();
      editProfileSubscription.remove();
      updatePostLikesSubscription.remove();
      updatePostRepostSubscription.remove();
      updatePostSaveSubscription.remove();
    };
  }, []);

  const header = () => { 
    return(
      <View>
        {profile && (
          <View>
            <View style={styles.header}>
              <TouchableOpacity style={styles.analitycsIcon} onPress={() => {navigation.navigate('searchUser')}} activeOpacity={1}>
                <Search />
              </TouchableOpacity>
              <TouchableOpacity style={styles.sideMenuIcon} onPress={() => {navigation.navigate('settings', {profile})}} activeOpacity={1}>
                <SideMenu />
              </TouchableOpacity>
            </View>
            <View style={styles.profileInfoHeader}>
              <Image source={{uri: `${BASE_URL}${profile?.avatar_url}`}} style={styles.userPhoto}/>
              <View style={styles.profileText}>
                <Text style={styles.fullName}>{profile?.name}</Text>
                <Text style={styles.userName}>{profile?.user_name}</Text>
              </View>
            </View>
            {profile?.biography ? (
              <Text style={styles.biography}>{profile.biography}</Text>
            ) : null}
            <View style={styles.profileLinks}>
              <TouchableOpacity onPress={() => {navigation.navigate('follows')}} activeOpacity={1}>
                <Text style={styles.profileLinksText}>{profile?.followers_count} followers</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openLink()} activeOpacity={1}>
                <Text style={styles.profileLinksText}>{profile?.link ? profile.link.replace(/^https?:\/\//, '') : ''}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.profileButton}>
              <ProfileButton title={'Edit profile'} onPress={() => navigation.navigate('editProfile', {profile})}/>
              <ProfileButton title={'Share profile'} onPress={() => bottomSheetShareRef.current.present()}/>
            </View>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Padding />
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <Tabs.Container 
          renderHeader={header}
          allowHeaderOverscroll={true}
          headerContainerStyle={{shadowColor: 'transparent'}}
          renderTabBar={(props) => (
            <MaterialTabBar 
              {...props}
              TabItemComponent={(itemProps) => (
                <MaterialTabItem {...itemProps} pressColor="transparent" pressOpacity={1} />
              )}
              indicatorStyle={{backgroundColor: Colors.black}} 
              activeColor={Colors.black} 
              inactiveColor={Colors.gray}
              getLabelText={(name) => name}
              labelStyle={{fontSize: 14, letterSpacing: 0.5, fontFamily: 'openSansSemiBold'}}
            />
          )}
        >
          <Tabs.Tab name="Posts">
            <Tabs.FlatList
              contentContainerStyle={{ flexGrow: 1 }}
              style={styles.profileFlatList}
              data={posts}
              keyExtractor={(item) => item.post_id.toString()}
              renderItem={({ item }) => <UserPost navigation={navigation} post={item} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>}
              ItemSeparatorComponent={() => <View style={styles.line}/>}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>You haven't any posts yet</Text>
                </View>
              }
            />
          </Tabs.Tab>

          <Tabs.Tab name="Replies"> 
            <Tabs.FlatList 
              contentContainerStyle={{ flexGrow: 1 }}
              style={styles.profileFlatList}
              data={replies}
              keyExtractor={(item) => item.post_id.toString()}
              renderItem={({ item }) => <UserReply navigation={navigation}  post={item} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>}
              ItemSeparatorComponent={() => <View style={styles.line}/>}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>You haven't any replies yet</Text>
                </View>
              }
            /> 
          </Tabs.Tab>

          <Tabs.Tab name="Reposts"> 
            <Tabs.FlatList 
              contentContainerStyle={{ flexGrow: 1 }}
              style={styles.profileFlatList}
              data={reposts}
              keyExtractor={(item) => item.repost_id.toString()}
              renderItem={({item}) => {
                const isMyPost = item.author_id === profile.user_id;
                return isMyPost ? (
                  <UserPost post={item} navigation={navigation} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>
                ) : (
                  <Post post={item} navigation={navigation}/>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.line}/>}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>You haven't any reposts yet</Text>
                </View>
              }
            /> 
          </Tabs.Tab> 
        </Tabs.Container> 
      )}
      <Edit visible={editVisible} post={selectedPost} onClose={() => setEditVisible(false)}/>

      <BottomSheetModal
        ref={bottomSheetShareRef}
        snapPoints={snapPointsShare}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView>
          <View style={styles.qrContainer}>
            <View>
              <Text style={styles.qrText}>{profile?.name}</Text>
              <Text style={styles.qrText}>@{profile?.user_name}</Text>
            </View>
            <QRCode
              value={`https://ourapp.com{user_id}`}
              size={200}
              enableLinearGradient={true}
              linearGradient={[Colors.black, Colors.gray]}
              logo={require('../assets/images/logo.png')}
              logoSize={50}
              logoBackgroundColor='white'
              logoBorderRadius={10}
              logoMargin={2}
            />
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrText: {
    textAlign: 'center',
    fontSize: 16,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  qrContainer: {
    margin: 'auto',
    paddingTop: 10,
    gap: 20
  },
  sheetBackground: {
    backgroundColor: Colors.white,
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
  profileInfoHeader: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileText: {
    marginLeft: 12,
    width: '80%',
  },
  userPhoto: {
    width: 70,
    height: 70,
    borderRadius: 50,
  },
  fullName: {
    fontSize: 23,
    fontFamily: 'openSansBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  biography: {
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
    marginTop: 10,
  },
  profileLinksText: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  profileLinks: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    backgroundColor: Colors.white,
  },
  profileFlatList: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideMenuIcon: {
    paddingRight: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  analitycsIcon: {
    paddingLeft: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  profileButton: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  line: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});