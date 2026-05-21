import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity, Linking, DeviceEventEmitter, ActivityIndicator} from 'react-native';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { Colors } from '../shared/tokens';
import { ProfileButton } from '../components/profileButton';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import { BASE_URL } from '../shared/tokens';
import BlockProfile from '../assets/images/blockProfile';
import { Post } from '../components/post';
import Back from '../assets/images/back';
import UserBox from '../assets/images/userBox';
import { VisitedUserReply } from '../components/visitedUserReply';
import { useTranslation } from 'react-i18next';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';

export function VisitedProfileScreen({ navigation, route }) {
  const { t } = useTranslation();
  const snapPointsAbout = useMemo(() => ['38%'], []);
  const bottomSheetAdoutRef = useRef<BottomSheetModal>(null);
  const snapPointsBlock = useMemo(() => ['51%'], []);
  const bottomSheetBlockRef = useRef<BottomSheetModal>(null);
  const snapPointsUnlock = useMemo(() => ['34%'], []);
  const bottomSheetUnblockRef = useRef<BottomSheetModal>(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [replies, setReplies] = useState([]);
  const [reposts, setReposts] = useState([]);
  const [followStatus, setFollowStatus] = useState(null);
  const [followersCount, setFollowersCount] = useState(null);
  const [isBlocked, setIsBlocked] = useState(null);
  const [isBlockedMe, setIsBlockedMe] = useState(null);
  const [isLoading, setIsLoading] = useState(true); 
  const { currentUserId } = route.params;
  const user_id = route.params.user_id;
  const fromChat = route.params.fromChat;
  const canSeeContent = !profile?.is_private || followStatus === 'accepted';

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

  const newMessage = async () => {
    if (fromChat) {
      navigation.goBack();
      return;
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const chatResponse = await fetch(`${BASE_URL}/users/get_chat_id/${user_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (chatResponse.ok) {
        const responseText = await chatResponse.text();
        const chatData = responseText ? JSON.parse(responseText) : null;
        if (chatData?.chat_id) {
          navigation.navigate('privateChat', { chat: chatData, currentUserId });
        } else {
          navigation.navigate('privateChat', { recipient: profile, currentUserId: currentUserId });
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchPosts = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userPostsResponse = await fetch(`${BASE_URL}/users/visited_user_posts/${user_id}`, {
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
      const userRepliesResponse = await fetch(`${BASE_URL}/users/visited_user_replies/${user_id}`, {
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
      const userRepostsResponse = await fetch(`${BASE_URL}/users/visited_user_reposts/${user_id}`, {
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

  const fetchUserProfile = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const visitedProfileResponse = await fetch(`${BASE_URL}/users/visited_profile/${user_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (visitedProfileResponse.ok) { 
        const visitedProfileData = await visitedProfileResponse.json(); 
        setProfile(visitedProfileData); 
        setFollowStatus(visitedProfileData?.follow_status);
        setFollowersCount(visitedProfileData?.followers_count);
        setIsBlocked(visitedProfileData?.is_blocked);
        setIsBlockedMe(visitedProfileData?.is_blocked_me);
      }
    } catch (error) {
      console.error(error);
    } 
  };

  const follow = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followingResponse = await fetch(`${BASE_URL}/users/follow/${user_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followingResponse.ok) { 
        const followingResponseData = await followingResponse.json();
        setFollowStatus(followingResponseData.status === 'unfollowed' ? 'none' : followingResponseData.status);
        if (followingResponseData.status === 'unfollowed') {
          if (followStatus === 'accepted') {
            setFollowersCount(prev => prev - 1);
          }
        } else if (followingResponseData.status === 'accepted') {
          setFollowersCount(prev => prev + 1);
        } 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const block = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const blockResponse = await fetch(`${BASE_URL}/users/block/${user_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (blockResponse.ok) { 
        const blockResponseData = await blockResponse.json();
        setIsBlocked(blockResponseData?.is_blocked);
        if(blockResponseData?.is_blocked === true){
          setFollowersCount(prev => (prev > 0 ? prev - 1 : 0));
          setFollowStatus('unfollowed');
        }
        DeviceEventEmitter.emit('block');
        {isBlocked ? (
          bottomSheetUnblockRef.current.dismiss()
        ) : (
          bottomSheetBlockRef.current.dismiss()
        )}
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

  const openBlockBottomSheet = () => {
    {isBlocked ? (
      bottomSheetUnblockRef.current.present()
    ) : (
      bottomSheetBlockRef.current.present()
    )}
  };

  useEffect(() => {
    fetchFullProfile();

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
      updatePostSendSubscription.remove();
      updatePostDeleteSendSubscription.remove();
      updatePostLikesSubscription.remove();
      updatePostRepostSubscription.remove();
      updatePostSaveSubscription.remove();
      updatePostReplySubscription.remove();
      updatePostDeleteReplySubscription.remove();
    };
  }, [user_id]);

  const header = () => { 
    return(
      <View>
        {profile && (
          <View>
            <View style={styles.header}>
              <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
                <Back />
              </TouchableOpacity>
              <View style={styles.headerMenu}>
                <TouchableOpacity style={styles.sideMenuIcon} onPress={() => {openBlockBottomSheet()}} activeOpacity={1}>
                  <BlockProfile width={29} height={29}/>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sideMenuIcon} onPress={() => {bottomSheetAdoutRef.current.present()}} activeOpacity={1}>
                  <UserBox />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.profileInfoHeader}>
              <Image source={{uri: `${BASE_URL}${profile?.avatar_url}`}} style={styles.userPhoto}/>
              <View style={styles.profileText}>
                <Text style={styles.fullName}>{profile?.name}</Text>
                <Text style={styles.userName}>{profile?.user_name}</Text>
              </View>
            </View>
            {!isBlockedMe && !isBlocked ? (
              <View>
                {profile?.biography ? (
                  <Text style={styles.biography}>{profile.biography}</Text>
                ) : null}
                <View style={styles.profileLinks}>
                  <TouchableOpacity onPress={() => {canSeeContent && navigation.navigate('visitedFollows', {user_id: user_id})}} activeOpacity={1}>
                    <Text style={styles.profileLinksText}>{followersCount} followers</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => openLink()} activeOpacity={1}>
                    <Text style={styles.profileLinksText}>{profile?.link ? profile.link.replace(/^https?:\/\//, '') : ''}</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.profileButton}>
                  {followStatus === 'accepted' ? (
                    <TouchableOpacity style={styles.confirmButton} onPress={() => follow()} activeOpacity={1}>
                      <Text style={styles.confirmButtonText}>Unfollow</Text>
                    </TouchableOpacity>
                  ) : followStatus === 'pending' ? (
                    <TouchableOpacity style={styles.confirmButtonRequested} onPress={() => follow()} activeOpacity={1}>
                      <Text style={styles.confirmButtonTextFollow}>Requested</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity style={styles.confirmButtonFollow} onPress={() => follow()} activeOpacity={1}>
                      <Text style={styles.confirmButtonTextFollow}>Follow</Text>
                    </TouchableOpacity>
                  )}
                  <ProfileButton title={'Message'} onPress={() => newMessage()}/>
                </View>
              </View>
            ) : null}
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
          renderTabBar={(props) => !isBlockedMe && !isBlocked ? ( 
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
          ) : null}
        >
          {isBlockedMe || isBlocked ? (
            <Tabs.Tab name="Blocked">
              <Tabs.ScrollView >
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>Content not available</Text>
                </View>
              </Tabs.ScrollView>
            </Tabs.Tab>
          ) : (
            [
              <Tabs.Tab name="Posts">
                <Tabs.FlatList
                  contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                  style={styles.profileFlatList}
                  data={canSeeContent ? posts : []}
                  keyExtractor={(item) => item.post_id.toString()}
                  renderItem={({ item }) => <Post post={item} navigation={navigation}/>}
                  ItemSeparatorComponent={() => <View style={styles.line}/>}
                  showsVerticalScrollIndicator={false}
                  ListEmptyComponent={
                    <View style={styles.empty}>
                      <Text style={styles.emptyText}>
                        {!canSeeContent ? "This account is private, follow to see posts" : "Author hasn't any posts yet"}
                      </Text>
                    </View>
                  }
                />
              </Tabs.Tab>,

              <Tabs.Tab name="Replies"> 
                <Tabs.FlatList 
                  contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                  style={styles.profileFlatList}
                  data={canSeeContent ? replies : []}
                  keyExtractor={(item) => item.post_id.toString()}
                  renderItem={({ item }) => <VisitedUserReply post={item} navigation={navigation}/>}
                  ItemSeparatorComponent={() => <View style={styles.line}/>}
                  showsVerticalScrollIndicator={false}
                  ListEmptyComponent={
                    <View style={styles.empty}>
                      <Text style={styles.emptyText}>
                        {!canSeeContent ? "This account is private, follow to see replies" : "Author hasn't any replies yet"}
                      </Text>
                    </View>
                  }
                />
              </Tabs.Tab >,

              <Tabs.Tab name="Reposts"> 
                <Tabs.FlatList 
                  contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                  style={styles.profileFlatList}
                  data={canSeeContent ? reposts : []}
                  keyExtractor={(item) => item.repost_id.toString()}
                  renderItem={({item}) => <Post post={item} navigation={navigation}/>}
                  ItemSeparatorComponent={() => <View style={styles.line}/>}
                  showsVerticalScrollIndicator={false}
                  ListEmptyComponent={
                    <View style={styles.empty}>
                      <Text style={styles.emptyText}>
                        {!canSeeContent ? "This account is private, follow to see reposts" : "Author hasn't any reposts yet"}
                      </Text>
                    </View>
                  }
                />
              </Tabs.Tab>
            ]
          )}
        </Tabs.Container> 
      )}
      <BottomSheetModal
        ref={bottomSheetAdoutRef}
        snapPoints={snapPointsAbout}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Text style={styles.bottomContentText}>{t('about_profile')}</Text>
          <View style={styles.bottomContentBlock}>
            <View style={styles.bottomContentFieldAvatar}>
              <View>
                <Text style={styles.bottomContentBlockTextHeader}>{t('name')}</Text>
                <Text style={styles.bottomContentBlockText}>{profile?.name} ({profile?.user_name})</Text>
              </View>
              <Image source={{uri: `${BASE_URL}${profile?.avatar_url}`}} style={styles.avatar}/>
            </View>
            <View style={styles.bottomContentField}>
              <Text style={styles.bottomContentBlockTextHeader}>{t('joined')}</Text>
              <Text style={styles.timestamp}>
                {new Date(profile?.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
              </Text>
            </View>
            <View style={styles.bottomContentField}>
              <Text style={styles.bottomContentBlockTextHeader}>{t('based_in')}</Text>
              <Text style={styles.bottomContentBlockText}>{profile?.based_in}</Text>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheetModal>

      <BottomSheetModal
        ref={bottomSheetBlockRef}
        snapPoints={snapPointsBlock}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Image source={{uri: `${BASE_URL}${profile?.avatar_url}`}} style={styles.avatarBlock}/>
          <View>
            <Text style={styles.bottomContentText}>Unblock {profile?.user_name} ?</Text>
            <Text style={styles.blockOption}>{"\u2022 "}They won't know that you unblocked them.</Text>
            <Text style={styles.blockOption}>{"\u2022 "}They will now be able to follow you.</Text>
            <Text style={styles.blockOption}>{"\u2022 "}They will now able to message you directly.</Text>
            <Text style={styles.blockOption}>{"\u2022 "}They will now able to see your posts, replies and reposts.</Text>
            <Text style={styles.blockOption}>{"\u2022 "}You will now see this profile posts in feeds.</Text>
          </View>
          <TouchableOpacity style={styles.blockButton} onPress={() => block()} activeOpacity={1}>
            <Text style={styles.textBlockButton}>Block</Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheetModal>

      <BottomSheetModal
        ref={bottomSheetUnblockRef}
        snapPoints={snapPointsUnlock}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Image source={{uri: `${BASE_URL}${profile?.avatar_url}`}} style={styles.avatarBlock}/>
          <View>
            <Text style={styles.bottomContentText}>Unblock {profile?.user_name} ?</Text>
            <Text style={styles.unblockOption}>They will now be able to see your profile, posts, replies and reposts, follow and message you.</Text>
          </View>
          <TouchableOpacity style={styles.blockButton} onPress={() => block()} activeOpacity={1}>
            <Text style={styles.textBlockButton}>Unblock</Text>
          </TouchableOpacity>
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
  unblockOption: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 16,
    textAlign: 'center',
  },
  blockOption: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 16,
  },
  textBlockButton: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
    letterSpacing: 0.5,
  },
  blockButton: {
    backgroundColor: Colors.black,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40, 
    width: '100%',
  },
  headerMenu: {
    flexDirection: 'row',
    gap: 11,
  },
  avatarBlock: {
    width: 80,
    height: 80,
    borderRadius: 50,
    margin: 'auto',
    marginBottom: 10,
  },
  timestamp: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  bottomContentField: {
    borderColor: Colors.liteGray,
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 10,
  },
  bottomContentFieldAvatar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bottomContentBlockTextHeader: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 5,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 50,
    marginLeft: 14,
  },
  bottomContentBlockText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  bottomContentBlock: {
    padding: 14,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    borderWidth: 1,
    backgroundColor: Colors.liteWhite,
  },
  sheetBackground: {
    backgroundColor: Colors.white,
  },
  bottomContentText: {
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    marginBottom: 15,
  },
  bottomContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
  },
  confirmButtonFollow: {
    backgroundColor: Colors.black,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 32, 
    width: 175,
  },
  confirmButtonTextFollow: {
    fontSize: 14,
    letterSpacing: 0.5,
    color: Colors.white,
    fontFamily: 'openSansSemiBold',
  },
  confirmButton: {
    backgroundColor: Colors.liteGray,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 32, 
    width: 175,
  },
  confirmButtonRequested: {
    backgroundColor: Colors.liteBlack,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 32, 
    width: 175,
  },
  confirmButtonText: {
    fontSize: 14,
    letterSpacing: 0.5,
    color: Colors.black,
    fontFamily: 'openSansSemiBold',
  },
  headerIconBack: {
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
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