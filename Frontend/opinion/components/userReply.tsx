import { View, TouchableOpacity, Text, StyleSheet, Platform, Vibration, Image, Alert, DeviceEventEmitter} from 'react-native';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import { Ionicons } from '@expo/vector-icons';
import Trash from '../assets/images/trash';
import Block from '../assets/images/block';
import EditPen from '../assets/images/editPen';
import Save from '../assets/images/save';
import Send from '../assets/images/send';
import Replies from '../assets/images/replies';
import Reposts from '../assets/images/reposts';
import Unrepost from '../assets/images/unrepost';
import Heart from '../assets/images/heart';
import HeartRed from '../assets/images/heartRed';
import * as Haptics from 'expo-haptics';
import { ScrollView } from 'react-native-gesture-handler';
import { useVideoPlayer, VideoView } from 'expo-video';
import ImageView from "react-native-image-viewing";
import * as SecureStore from 'expo-secure-store';
import { StatusBar } from 'react-native';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';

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

export function UserReply({ navigation, post, onEdit }) {
  const [visible, setVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [isSave, setIsSave] = useState(post?.is_saved);
  const [isLike, setIsLike] = useState(post?.is_like);
  const [replyesCount, setReplyesCount] = useState(post?.replies_count);
  const [sendCount, setSendCount] = useState(post?.send_count);
  const [likesCount, setLikesCount] = useState(post?.likes_count);
  const [repostsCount, setRepostsCount] = useState(post?.reposts_count);
  const [isRepost, setIsRepost] = useState(post?.is_repost);

  const [isSaveRoot, setIsSaveRoot] = useState(post?.posts_posts_parent_idToposts?.is_saved);
  const [isLikeRoot, setIsLikeRoot] = useState(post?.posts_posts_parent_idToposts?.is_like);
  const [likesCountRoot, setLikesCountRoot] = useState(post?.posts_posts_parent_idToposts?.likes_count);
  const [replyesCountRoot, setReplyesCountRoot] = useState(post?.posts_posts_parent_idToposts?.replies_count);
  const [sendCountRoot, setSendCountRoot] = useState(post?.posts_posts_parent_idToposts?.send_count);
  const [repostsCountRoot, setRepostsCountRoot] = useState(post?.posts_posts_parent_idToposts?.reposts_count);
  const [isRepostRoot, setIsRepostRoot] = useState(post?.posts_posts_parent_idToposts?.is_repost);

  const snapPointsPost = useMemo(() => ['33%'], []);
  const bottomSheetPostRef = useRef<BottomSheetModal>(null);
  const snapPointsRootPost = useMemo(() => ['19%'], []);
  const bottomSheetRootPostRef = useRef<BottomSheetModal>(null);

  const photoMedia = post?.media?.filter(m => m.media_type === "photo") || [];
  const images = photoMedia.map(m => ({uri: `${BASE_URL}${m.media_url}`}));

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

  const saveRoot = async () => {
    const newSaveState = !isSaveRoot;
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const saveResponse = await fetch(`${BASE_URL}/users/save/${post.posts_posts_parent_idToposts.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (saveResponse.ok) { 
        setIsSaveRoot(newSaveState);
        DeviceEventEmitter.emit('update_post_save', { 
          post_id: post.posts_posts_parent_idToposts.post_id, 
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

  const likeRoot = async () => {
    const newLikeState = !isLikeRoot;
    const newLikesCount = newLikeState ? likesCountRoot + 1 : likesCountRoot - 1;
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const likeResponse = await fetch(`${BASE_URL}/users/like/${post.posts_posts_parent_idToposts.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (likeResponse.ok) {
        setLikesCountRoot(newLikesCount);
        setIsLikeRoot(newLikeState);
        DeviceEventEmitter.emit('update_post_likes', { 
          post_id: post.posts_posts_parent_idToposts.post_id, 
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

  const repostRoot = async () => {
    const newRepostState = !isRepostRoot;
    const newRepostsCount = newRepostState ? repostsCountRoot + 1 : repostsCountRoot - 1;
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const repostResponse = await fetch(`${BASE_URL}/users/repost/${post.posts_posts_parent_idToposts.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (repostResponse.ok) {
        setRepostsCount(newRepostsCount);
        setIsRepost(newRepostState);
        DeviceEventEmitter.emit('update_post_reposts', { 
          post_id: post.posts_posts_parent_idToposts.post_id, 
          is_repost: newRepostState,
          reposts_count: newRepostsCount 
        });
        DeviceEventEmitter.emit('new_post_repost', {
          is_repost: newRepostState,
          post: post.posts_posts_parent_idToposts
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const send = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    navigation.push('sendPost', { post: post })
  }

  const sendRoot = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    navigation.push('sendPost', { post: post.posts_posts_parent_idToposts })
  }

  const renderBackdrop = useCallback((props) => (
    <BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5} 
      pressBehavior="close" 
    />
  ), []);


  const editPost = () => {
    bottomSheetPostRef.current.dismiss();
    onEdit(post);
  };

  const deletePost = async (post_id) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const deletePostResponse = await fetch(`${BASE_URL}/users/delete_post/${post_id}`, {
        method: 'DELETE',
        headers: {'Authorization': `Bearer ${accessToken}`}
      });
      if (deletePostResponse.ok) {
        const deletePostResponseData = await deletePostResponse.json(); 
        if (deletePostResponseData.parent_id) {
          DeviceEventEmitter.emit('delete_post');
          DeviceEventEmitter.emit('delete_reply', { 
            post_id: deletePostResponseData.parent_id
          });
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const confirmDeletePost = () => {
    bottomSheetPostRef.current.dismiss();
    Alert.alert('Are you sure?', 'Do you really want to delete this post?', [
      {
        text: 'Cansel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deletePost(post.post_id);
        }
      }
    ]);
  };

  useEffect(() => {
    if (visible) {
      StatusBar.setHidden(true, 'fade');
    } else {
      StatusBar.setHidden(false, 'fade');
    }
  }, [visible]);

  useEffect(() => {
    setIsSave(post.is_saved);
    setIsSaveRoot(post.posts_posts_parent_idToposts.is_saved);

    setIsLike(post.is_like);
    setLikesCount(post.likes_count);

    setIsLikeRoot(post.posts_posts_parent_idToposts.is_like);
    setLikesCountRoot(post.posts_posts_parent_idToposts.likes_count);

    setReplyesCount(post.replies_count);
    setReplyesCountRoot(post.posts_posts_parent_idToposts.replies_count);

    setSendCount(post.send_count);
    setSendCountRoot(post.posts_posts_parent_idToposts.send_count);

    setIsRepost(post.is_repost);
    setRepostsCount(post.reposts_count);

    setIsRepostRoot(post.posts_posts_parent_idToposts.is_repost);
    setRepostsCountRoot(post.posts_posts_parent_idToposts.reposts_count);
  }, [
    post.is_saved,
    post.posts_posts_parent_idToposts.is_saved, 
    post.is_like, 
    post.likes_count, 
    post.posts_posts_parent_idToposts.is_like, 
    post.posts_posts_parent_idToposts.likes_count, 
    post.replies_count,
    post.posts_posts_parent_idToposts.replies_count,
    post.send_count,
    post.posts_posts_parent_idToposts.send_count,
    post.is_repost, 
    post.reposts_count,
    post.posts_posts_parent_idToposts.is_repost, 
    post.posts_posts_parent_idToposts.reposts_count
  ]); 

  const aboutPostClick = () => {
    bottomSheetPostRef.current.present()
  }

  const aboutPostRootClick = () => {
    bottomSheetRootPostRef.current.present()
  }

  const reply = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    navigation.push('reply', { post: post })
  }

  const replyToRoot = () => {
    navigation.push('reply', { post: post.posts_posts_parent_idToposts });
  };

  return(
    <View>
      <View style={styles.container}>
        <View style={styles.avatarColumn}> 
          <Image 
            source={{uri: `${BASE_URL}${post?.posts_posts_parent_idToposts?.users?.avatar_url}`}} 
            style={styles.avatar}
          />
          <View style={styles.verticalLine} />
        </View>

        <View style={styles.flexOne}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <TouchableOpacity activeOpacity={1} onPress={() => {navigation.navigate('visitedProfile', { user_id: post?.posts_posts_parent_idToposts?.author_id })}}>
                <Text style={styles.headerTextUsername}>{post?.posts_posts_parent_idToposts?.users?.user_name}</Text>
              </TouchableOpacity>
              <Text style={styles.timestamp}>
                {new Date(post?.posts_posts_parent_idToposts?.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
              </Text>
            </View>
            <TouchableOpacity style={styles.moreIcon} activeOpacity={1} onPress={aboutPostRootClick}>
              <Ionicons name="ellipsis-horizontal" size={18} color={Colors.black} />
            </TouchableOpacity>
          </View>
          <Text style={styles.contentText}>{post?.posts_posts_parent_idToposts?.content}</Text>
          {post?.posts_posts_parent_idToposts?.media && post?.posts_posts_parent_idToposts?.media?.length > 0 && (
            <View style={styles.mediaWrapper}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.scrollMediaImage}
                contentContainerStyle={styles.scrollContent}
              >
                {post?.posts_posts_parent_idToposts?.media?.map((item, index) => (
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
          <View style={styles.activity}>
            <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => likeRoot()}>
              {isLikeRoot ? (
              <HeartRed width={21} height={21} />
              ) : (
                <Heart width={21} height={21} />
              )}
              <Text style={styles.bottomIconText}>{likesCountRoot}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => replyToRoot()}>
              <Replies width={20} height={20}/>
              <Text style={styles.bottomIconText}>{replyesCountRoot}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => repostRoot()}>
              {isRepostRoot ? (
                <Unrepost width={20} height={20} />
              ) : (
                <Reposts width={20} height={20}/>
              )}
              <Text style={styles.bottomIconText}>{repostsCountRoot}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => sendRoot()}>
              <Send width={21} height={21}/>
              <Text style={styles.bottomIconText}>{sendCountRoot}</Text>
            </TouchableOpacity>
          </View>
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
      <View style={styles.container}>
        <Image source={{uri: `${BASE_URL}${post?.users?.avatar_url}`}} style={styles.avatar}/>
        <View style={styles.flexOne}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.headerTextUsername}>{post?.users?.user_name}</Text>
              <Text style={styles.timestamp}>
                {new Date(post?.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
              </Text>
            </View>
            <TouchableOpacity style={styles.moreIcon} activeOpacity={1} onPress={aboutPostClick}>
              <Ionicons name="ellipsis-horizontal" size={18} color={Colors.black} />
            </TouchableOpacity>
          </View>
          <Text style={styles.contentText}>{post?.content}</Text>
          {post.media && post.media.length > 0 && (
            <View style={styles.mediaWrapper}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.scrollMediaImage}
                contentContainerStyle={styles.scrollContent}
              >
                {post.media.map((item, index) => (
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
              <Text style={styles.bottomIconText}>{replyesCount}</Text>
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
        </View>

        <ImageView images={images}
          imageIndex={imageIndex}
          visible={visible}
          onRequestClose={() => setVisible(false)}
          doubleTapToZoomEnabled
          swipeToCloseEnabled={true}
          presentationStyle="overFullScreen" 
        />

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
            <View style={styles.bottomPost}>
              <Text style={styles.bottomPostText}>Edit post</Text>
              <TouchableOpacity style={styles.bottomPostRow} onPress={() => editPost()} activeOpacity={1}>
                <EditPen />
              </TouchableOpacity>
            </View>
            <View style={styles.bottomPost}>
              <Text style={styles.bottomPostDelete}>Delete post</Text>
              <TouchableOpacity style={styles.bottomPostRow} onPress={() => confirmDeletePost()} activeOpacity={1}>
                <Trash />
              </TouchableOpacity>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>Deleting action won't be undone.</Text>
            </View>
          </BottomSheetView>
        </BottomSheetModal>

        <BottomSheetModal
          ref={bottomSheetRootPostRef}
          snapPoints={snapPointsRootPost}
          enableDynamicSizing={false}
          enablePanDownToClose={true}
          backdropComponent={renderBackdrop}
          backgroundStyle={styles.sheetBackground}
        >
          <BottomSheetView style={styles.bottomContentPost}>
            <View style={styles.bottomPost}>
              {isSaveRoot ? (
                <Text style={styles.bottomPostText}>Saved in profile</Text>
              ) : (
                <Text style={styles.bottomPostText}>Save post</Text>
              )}
              <TouchableOpacity style={styles.bottomPostRow} onPress={() => saveRoot()} activeOpacity={1}>
                <Save fill={isSaveRoot ? "#000" : "#ffffff"}/>
              </TouchableOpacity>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>Only you can see your saved posts. The author won't be notified.</Text>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
      </View>
    </View>
  )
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
  avatarColumn: {
    alignItems: 'center',
  },
  verticalLine: {
    flex: 1,
    width: 1,
    backgroundColor: Colors.liteGray,
    marginTop: 4,
    marginBottom: -10,
  },
  bottomPostTextRed: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: 'red',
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
  bottomPostDelete: {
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
  container: {
    marginTop: 13,
    flexDirection: 'row',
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
  header: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  headerText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextUsername: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
    marginRight: 8,
  },
  timestamp: {
    fontSize: 11,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    marginTop: 2,
  },
  moreIcon: {
    marginRight: 3,
    paddingLeft: 15,
    paddingRight: 10,
    paddingVertical: 1,
  },
  contentText: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    letterSpacing: 0.5,
    marginBottom: 4,
    marginRight: 6,
  },
  mediaWrapper: {
    marginLeft: -60,
  },
  scrollMediaImage: {
    marginBottom: 5,
  },
  scrollContent: {
    paddingLeft: 60,
    paddingRight: 12,
  },
  mediaImage: {
    borderRadius: 15,
    marginRight: 8,
  },
  activity: {
    flexDirection: 'row',
    gap: 10,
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
  }
});
