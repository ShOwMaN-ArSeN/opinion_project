import { useState, useCallback, useMemo, useRef, useEffect  } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity, DeviceEventEmitter, Linking, Alert } from 'react-native';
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
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { Follows } from '../components/follows';

export function UserProfileScreen({ navigation }) {
  const snapPointsFollows = useMemo(() => ['94%'], []);
  const bottomSheetFollowsRef = useRef<BottomSheetModal>(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [replies, setReplies] = useState([]);
  const [reposts, setReposts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [editVisible, setEditVisible] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followingCount, setFollowingCount] = useState(null);
  const [followersCount, setFollowersCount] = useState(null);

  const openLink = async () => {
    if (!profile?.link) return;
    await Linking.openURL(profile?.link);
  };

  const renderBackdrop = useCallback((props) => (
    <BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5} 
      pressBehavior="close" 
    />
  ), []);

  const fetchFollowers = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followersResponse = await fetch(`${BASE_URL}/users/user_followers`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followersResponse.ok) { 
        const followersData = await followersResponse.json(); 
        setFollowers(followersData?.list);
        setFollowersCount(followersData?.followers_count);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFollowing = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followingResponse = await fetch(`${BASE_URL}/users/user_following`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followingResponse.ok) { 
        const followingData = await followingResponse.json(); 
        setFollowing(followingData?.list);
        setFollowingCount(followingData?.following_count);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const openFollows = () => {
    fetchFollowers();
    fetchFollowing();
    bottomSheetFollowsRef.current?.present();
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

  useEffect(() => {
    fetchUserProfile();
    fetchPosts();
    fetchReposts();

    const editPostSubscription = DeviceEventEmitter.addListener('edit_post', () => {
      fetchPosts();
      fetchReposts();
    });
    const deletePostSubscription = DeviceEventEmitter.addListener('delete_post', () => {
      fetchPosts();
      fetchReposts();
    });
    const editProfileSubscription = DeviceEventEmitter.addListener('edit_profile', () => {
      fetchUserProfile();
      fetchPosts();
      fetchReposts();
    });
    const editProfileAvatarSubscription = DeviceEventEmitter.addListener('edit_profile_avatar', () => {
      fetchUserProfile();
      fetchPosts();
      fetchReposts();
    });
    const newPostSubscription = DeviceEventEmitter.addListener('post_created', () => {
      fetchPosts();
    });
    const newPostRepostSubscription = DeviceEventEmitter.addListener('new_post_repost', () => {
      fetchReposts();
    });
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
      setReposts(prev => 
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
      setReposts(prev => 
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

    return () => {
      editPostSubscription.remove();
      deletePostSubscription.remove();
      newPostSubscription.remove();
      newPostRepostSubscription.remove();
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
              <TouchableOpacity style={styles.analitycsIcon} onPress={() => {navigation.navigate('followSuggestion')}} activeOpacity={1}>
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
            <Text style={styles.biography}>{profile?.biography}</Text>
            <View style={styles.profileLinks}>
              <TouchableOpacity onPress={() => openFollows()} activeOpacity={1}>
                <Text style={styles.profileLinksText}>{profile?.followers_count} followers</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openLink()} activeOpacity={1}>
                <Text style={styles.profileLinksText}>{profile?.link ? profile.link.replace(/^https?:\/\//, '') : ''}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.profileButton}>
              <ProfileButton title={'Edit profile'} onPress={() => navigation.navigate('editProfile', {profile})}/>
              <ProfileButton title={'Share profile'} onPress={() => {}}/>
            </View>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Padding />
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
            renderItem={({ item }) => <UserPost post={item} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>}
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
            renderItem={({ item }) => <UserPost post={item} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>}
            ItemSeparatorComponent={() => <View style={styles.line}/>}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any replies yet</Text>
              </View>
            }
          /> 
        </Tabs.Tab > 

        <Tabs.Tab name="Reposts"> 
          <Tabs.FlatList 
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.profileFlatList}
            data={reposts}
            keyExtractor={(item) => item.repost_id.toString()}
            renderItem={({item}) => {
              const isMyPost = item.author_id === profile.user_id;
              return isMyPost ? (
                <UserPost post={item} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>
              ) : (
                <Post post={item} />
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

      <BottomSheetModal
        ref={bottomSheetFollowsRef}
        snapPoints={snapPointsFollows}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Follows 
            followers={followers} 
            following={following}
            followingCount={followingCount}
            followersCount={followersCount} 
          />
        </BottomSheetView>
      </BottomSheetModal>
      
      <Edit visible={editVisible} post={selectedPost} onClose={() => setEditVisible(false)}/>
    </View>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: Colors.white,
  },
  bottomContent: {
    paddingTop: 5,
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