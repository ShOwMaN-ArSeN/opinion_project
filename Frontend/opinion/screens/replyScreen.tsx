import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, RefreshControl, FlatList, DeviceEventEmitter, Platform,  View, TouchableOpacity, Image, Vibration, StatusBar } from 'react-native';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import ImageView from "react-native-image-viewing";
import { ScrollView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import Block from '../assets/images/block';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Colors } from '../shared/tokens';
import { UserPost } from '../components/userPost';
import { Post } from '../components/post';
import { Reply } from '../components/reply';
import { Edit } from '../components/edit';
import Save from '../assets/images/save';
import Send from '../assets/images/send';
import Replies from '../assets/images/replies';
import Reposts from '../assets/images/reposts';
import Unrepost from '../assets/images/unrepost';
import Heart from '../assets/images/heart';
import HeartRed from '../assets/images/heartRed';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import * as Haptics from 'expo-haptics';

const MediaItem = ({ media, photoMedia, setImageIndex, setVisible }) => {
  const uri = `${BASE_URL}${media.media_url}`;
  const photoIndex = photoMedia.findIndex(m => m.media_url === media.media_url);

  const calculateSize = () => {
    const screenWidth = 250;
    const maxHeight = 300;
    const aspectRatio = media.width / media.height;
    let finalWidth = screenWidth;
    let finalHeight = screenWidth / aspectRatio;
    if (finalHeight > maxHeight) {
      finalHeight = maxHeight;
      finalWidth = maxHeight * aspectRatio;
    }
    return { width: finalWidth, height: finalHeight };
  };

  const size = calculateSize();

  const player = useVideoPlayer(uri, (player) => {
    player.loop = true;
    player.muted = true;
    player.pause();
  });

  if (media.media_type === 'video') {
    return (
      <VideoView
        player={player}
        style={[size, { borderRadius: 15, marginRight: 8 }]}
        allowsFullscreen={true}
        allowsPictureInPicture={true}
        nativeControls={true}
      />
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => {
        setImageIndex(photoIndex);
        setVisible(true);
      }}
    >
      <Image source={{ uri }} style={[styles.mediaImage, size]}/>
    </TouchableOpacity>
  );
};

export function ReplyScreen({ navigation, route }) {
  const { post } = route.params;
  const { currentUserId } = route.params;
  const [replys, setReplys] = useState([]);
  const [filter, setFilter] = useState('Recent');
  const [refreshing, setRefreshing] = useState(false);
  const [visible, setVisible] = useState(false);
  const [replyVisible, setReplyVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [isLike, setIsLike] = useState(post?.is_like);
  const [likesCount, setLikesCount] = useState(post?.likes_count);
  const [repostsCount, setRepostsCount] = useState(post?.reposts_count);
  const [isRepost, setIsRepost] = useState(post?.is_repost);
  const [isSave, setIsSave] = useState(post?.is_saved);
  const [repliesCount, setRepliesCount] = useState(post?.replies_count);
  const [sendCount, setSendCount] = useState(post?.send_count);
  const [selectedPost, setSelectedPost] = useState(null);
  const [editVisible, setEditVisible] = useState(false);
  const snapPointsPost = useMemo(() => ['19%'], []);
  const bottomSheetPostRef = useRef<BottomSheetModal>(null);
  const photoMedia = post?.media?.filter(m => m.media_type === "photo") || [];
  const images = photoMedia.map(m => ({uri: `${BASE_URL}${m.media_url}`}));
  
  const renderBackdrop = useCallback((props) => (
    <BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5} 
      pressBehavior="close" 
    />
  ), []);

  const reply = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      Vibration.vibrate(50);
    }
    setReplyVisible(true);
  }

  const fetchReplysRecent = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const replysResponse = await fetch(`${BASE_URL}/users/replys_recent/${post.post_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (replysResponse.ok) { 
        const replysData = await replysResponse.json(); 
        setReplys(replysData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReplysTop = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const replysResponse = await fetch(`${BASE_URL}/users/replys_top/${post.post_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (replysResponse.ok) { 
        const replysData = await replysResponse.json(); 
        setReplys(replysData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const save = async () => {
    const newSaveState = !isSave;
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const saveResponse = await fetch(`${BASE_URL}/users/save/${post.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (saveResponse.ok) {
        setIsSave(newSaveState);
        DeviceEventEmitter.emit('update_post_save', { 
          post_id: post.post_id, 
          is_saved: newSaveState
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const like = async () => {
    const newLikeState = !isLike;
    const newLikesCount = newLikeState ? likesCount + 1 : likesCount - 1;
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const likeResponse = await fetch(`${BASE_URL}/users/like/${post.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (likeResponse.ok) {
        setLikesCount(newLikesCount);
        setIsLike(newLikeState);
        DeviceEventEmitter.emit('update_post_likes', { 
          post_id: post.post_id, 
          is_like: newLikeState,
          likes_count: newLikesCount 
        });
      }
    } catch (error) {
      console.error(error);
    }
  };
  
  const repost = async () => {
    const newRepostState = !isRepost;
    const newRepostsCount = newRepostState ? repostsCount + 1 : repostsCount - 1;
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const repostResponse = await fetch(`${BASE_URL}/users/repost/${post.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (repostResponse.ok) {
        setRepostsCount(newRepostsCount);
        setIsRepost(newRepostState);
        DeviceEventEmitter.emit('update_post_reposts', { 
          post_id: post.post_id, 
          is_repost: newRepostState,
          reposts_count: newRepostsCount 
        });
        DeviceEventEmitter.emit('new_post_repost', {
          is_repost: newRepostState,
          post: post
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const goToParent = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const parentPostRespons = await fetch(`${BASE_URL}/users/get_post/${post.parent_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (parentPostRespons.ok) {
        const parentPostData = await parentPostRespons.json();
        console.log('qeqwqwe')
        navigation.push('reply', { post: parentPostData});
      }
    } catch (error) {
      console.error(error);
    }
  };

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    if(filter === 'Recent'){
      fetchReplysRecent();
    } else if(filter === 'Top'){
      fetchReplysTop();
    }
  }, [filter]);

  const send = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    navigation.push('sendPost', { post: post })
  }

  const header = useMemo(() => {
    return(
      <View>
        <View style={styles.containerTopPost}>
          <Image source={{uri: `${BASE_URL}${post?.users?.avatar_url}`}} style={styles.avatar}/>
          <View style={styles.flexOne}>
            <View style={styles.headerTopPost}>
              <View style={styles.headerTextTopPost}>
                <View style={styles.headerTextTopPostInfo}>
                  <TouchableOpacity activeOpacity={1} onPress={() => {navigation.navigate('visitedProfile', { user_id: post?.author_id })}}>
                    <Text style={styles.headerTextUsername}>{post?.users?.user_name}</Text>
                  </TouchableOpacity>
                  <Text style={styles.timestamp}>
                    {new Date(post?.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
                  </Text>
                </View>
                {post?.parent_id && (
                  <TouchableOpacity style={styles.parentLinkContainer} onPress={() => goToParent()} activeOpacity={1}>
                    <Text style={styles.parentLinkText}>Go up</Text>
                  </TouchableOpacity>
                )} 
              </View>
            </View>
          </View>
        </View>
        <View style={styles.mainContent}>
          {post?.content && (
            <Text style={styles.contentText}>{post?.content}</Text>
          )}
          {post?.media && post?.media?.length > 0 && (
            <View style={styles.mediaWrapper}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.scrollMediaImage}
                contentContainerStyle={styles.scrollContent}
              >
                {post?.media?.map((item, index) => (
                  <MediaItem
                    key={index}
                    media={item}
                    photoMedia={photoMedia}
                    setImageIndex={setImageIndex}
                    setVisible={setVisible}
                  />
                ))}
              </ScrollView>
            </View>
          )}
        </View>
        <View style={styles.activity}>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => like()}>
            {isLike ? (
            <HeartRed width={21} height={21} />
            ) : (
              <Heart width={21} height={21} />
            )}
            <Text style={styles.bottomIconText}>{likesCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => reply()}>
            <Replies width={20} height={20}/>
            <Text style={styles.bottomIconText}>{repliesCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => repost()}>
            {isRepost ? (
              <Unrepost width={20} height={20} />
            ) : (
              <Reposts width={20} height={20}/>
            )}
            <Text style={styles.bottomIconText}>{repostsCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => send()}>
            <Send width={21} height={21}/>
            <Text style={styles.bottomIconText}>{sendCount}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.sortLine}>
          <TouchableOpacity style={styles.sort} activeOpacity={1} onPress={() => {setFilter('Recent'); fetchReplysRecent()}}>
            <Text style={[styles.sortLineText, { color: filter === 'Recent' ? Colors.black : Colors.gray }]}>Recent</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sort} activeOpacity={1} onPress={() => {setFilter('Top'); fetchReplysTop()}}>
            <Text style={[styles.sortLineText, { color: filter === 'Top' ? Colors.black : Colors.gray }]}>Top</Text>
          </TouchableOpacity>
        </View>
        <ImageView
          images={images}
          imageIndex={imageIndex}
          visible={visible}
          onRequestClose={() => setVisible(false)}
          doubleTapToZoomEnabled
          swipeToCloseEnabled={true}
          presentationStyle="overFullScreen" 
        />
      </View>
    );
  }, [post, visible, imageIndex, isSave, isLike, isRepost, filter, repliesCount, likesCount, repostsCount, sendCount]);

  const aboutPostClick = () => {
    bottomSheetPostRef.current.present()
  }

  useEffect(() => {
    if (visible) {
      StatusBar.setHidden(true, 'fade');
    } else {
      StatusBar.setHidden(false, 'fade');
    }
  }, [visible]);

  useEffect(() => {
    fetchReplysRecent();

    const editPostSubscription = DeviceEventEmitter.addListener('edit_post', () => {
      if(filter === 'Recent'){
        fetchReplysRecent();
      } else if(filter === 'Top'){
        fetchReplysTop();
      }
    });
    const newReplySubscription = DeviceEventEmitter.addListener('new_reply', () => {
      setRepliesCount(prevCount => prevCount + 1);
      if(filter === 'Recent'){
        fetchReplysRecent();
      } else if(filter === 'Top'){
        fetchReplysTop();
      }
    });
    const deleteReplySubscription = DeviceEventEmitter.addListener('delete_reply', () => {
      setRepliesCount(prevCount => prevCount - 1);
      if(filter === 'Recent'){
        fetchReplysRecent();
      } else if(filter === 'Top'){
        fetchReplysTop();
      }
    });
    const updatePostLikesSubscription = DeviceEventEmitter.addListener('update_post_likes', (data) => {
      setReplys(prev => 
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
      setReplys(prev => 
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
      setReplys(prev => 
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
    const updatePostSendSubscription = DeviceEventEmitter.addListener('new_send', () => {
      setSendCount(prevCount => prevCount + 1);
    });
    const updatePostDeleteSendSubscription = DeviceEventEmitter.addListener('delete_send', () => {
      setSendCount(prevCount => prevCount + 1);
    });

    return () => {
      updatePostSendSubscription.remove();
      updatePostDeleteSendSubscription.remove();
      editPostSubscription.remove();
      newReplySubscription.remove();
      deleteReplySubscription.remove();
      updatePostLikesSubscription.remove();
      updatePostRepostSubscription.remove();
      updatePostSaveSubscription.remove();
    };
  }, [filter])

  return (
    <View style={styles.container}>
     <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Reply</Text>
        <TouchableOpacity style={styles.moreIcon} activeOpacity={1} onPress={aboutPostClick}>
          <Ionicons name="ellipsis-horizontal" size={18} color={Colors.black} />
        </TouchableOpacity>
      </View>

      <FlatList
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}
        style={styles.replyFlatList}
        data={replys}
        keyExtractor={(item) => item.post_id.toString()}
        renderItem={({item}) => {
          const isMyPost = item.author_id === currentUserId;
          return isMyPost ? (
            <UserPost navigation={navigation} post={item} onEdit={(post) => {setSelectedPost(post), setEditVisible(true)}}/>
          ) : (
            <Post post={item} navigation={navigation}/>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.line}/>}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No replies yet</Text>
          </View>
        }
      />
      
      <View style={styles.absoluteBottom}>
        <TouchableOpacity style={styles.absoluteBottomRow} onPress={() => reply()} activeOpacity={1}>
          <Text style={styles.bottomRowText}>Add your reply...</Text>
        </TouchableOpacity>
      </View>

      <Reply visible={replyVisible} onClose={() => setReplyVisible(false)} post={post}/>
      <Edit visible={editVisible} post={selectedPost} onClose={() => setEditVisible(false)}/>

      <BottomSheetModal
        ref={bottomSheetPostRef}
        snapPoints={snapPointsPost}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContentPost}>
          <View style={styles.bottomPost}>
            {isSave ? (
              <Text style={styles.bottomPostText}>Saved in profile</Text>
            ) : (
              <Text style={styles.bottomPostText}>Save post</Text>
            )}
            <TouchableOpacity style={styles.bottomPostRow} onPress={() => save()} activeOpacity={1}>
              <Save fill={isSave ? "#000" : "#ffffff"}/>
            </TouchableOpacity>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>Only you can see your saved posts. The author won't be notified.</Text>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  infoBox: {
    paddingHorizontal: 20,
    marginTop: 4,
  },
  infoText: {
    fontSize: 14,
    fontFamily: 'openSansRegular',
    color: Colors.gray,
    lineHeight: 18,
    textAlign: 'center',
  },
  parentLinkContainer: {
    backgroundColor: Colors.black,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
  },
  parentLinkText: {
    color: Colors.white,
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
  },
  absoluteBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingBottom: 20,
    paddingTop: 5,
    backgroundColor: Colors.white,
    overflow: 'visible', 
  },
  absoluteBottomRow: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    backgroundColor: Colors.liteGray,
    borderRadius: 30,
    marginHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: -25, 
  },
  bottomRowText: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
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
  sort: {
    paddingVertical: 6,
  },
  sortLineText: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
  },
  sortLine: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
    borderTopWidth: 1,
    borderTopColor: Colors.liteGray,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  headerTextTopPostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainContent: {
    paddingLeft: 12,
  },
  bottomContentPost: {
    paddingTop: 5,
    paddingHorizontal: 30,
  },
  bottomPost: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    paddingLeft: 14,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    borderWidth: 1,
    backgroundColor: Colors.liteWhite,
    marginBottom: 12,
  },
  bottomPostRow: {
    padding: 10,
  },
  bottomPostTextRed: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: 'red',
  },
  bottomPostText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  sheetBackground: {
    backgroundColor: Colors.white,
  },
  line: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  replyFlatList: {
    flex: 1,
  },
  activity: {
    flexDirection: 'row',
    gap: 10,
    marginLeft: 12,
  },
  bottomIcon: {
    paddingRight: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  bottomIconText: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  contentText: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    letterSpacing: 0.5,
    marginRight: 12,
    marginTop: 6,
  },
  mediaWrapper: {
    marginLeft: -60,
  },
  scrollMediaImage: {
    marginBottom: 5,
    marginTop: 5,
  },
  scrollContent: {
    paddingLeft: 55,
    paddingRight: 12,
  },
  moreIcon: {
    paddingRight: 9,
    paddingLeft: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  timestamp: {
    fontSize: 11,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    marginTop: 2,
  },
  headerTextUsername: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
    marginRight: 8,
  },
  headerTextTopPost: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTopPost: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginHorizontal: 6,
  },
  flexOne: {
    flex: 1,
  },
  containerTopPost: {
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  headerIconBack: {
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 3,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  mediaImage: {
    borderRadius: 15,
    marginRight: 8,
  },
});
