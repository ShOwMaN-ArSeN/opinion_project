import { View, TouchableOpacity, Text, StyleSheet, Image, Alert, DeviceEventEmitter} from 'react-native';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import { Ionicons } from '@expo/vector-icons';
import Trash from '../assets/images/trash';
import EditPen from '../assets/images/editPen';
import Save from '../assets/images/save';
import Send from '../assets/images/send';
import Replies from '../assets/images/replies';
import Reposts from '../assets/images/reposts';
import Heart from '../assets/images/heart';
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

export function UserPost({ post, onEdit }) {
  const [visible, setVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [isSave, setIsSave] = useState(false);
  const snapPointsPost = useMemo(() => ['27%'], []);
  const bottomSheetPostRef = useRef<BottomSheetModal>(null);
  const photoMedia = post?.media?.filter(m => m.media_type === "photo") || [];
  const images = photoMedia.map(m => ({uri: `${BASE_URL}${m.media_url}`}));

  const fetchCheckSave = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const checkSaveResponse = await fetch(`${BASE_URL}/users/check_save/${post.post_id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (checkSaveResponse.ok) { 
        const checkSaveData = await checkSaveResponse.json(); 
        setIsSave(checkSaveData.saved); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const save = async () => {
    const previousSaveState = isSave;
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const saveResponse = await fetch(`${BASE_URL}/users/save/${post.post_id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (saveResponse.ok) { 
        setIsSave(!previousSaveState);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (visible) {
      StatusBar.setHidden(true, 'fade');
    } else {
      StatusBar.setHidden(false, 'fade');
    }
  }, [visible]);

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
        DeviceEventEmitter.emit('delete_post');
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

  const aboutPostClick = async () => {
    await fetchCheckSave();
    bottomSheetPostRef.current.present()
  }

  return(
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
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Heart width={21} height={21}/>
            <Text style={styles.bottomIconText}>{post?.likes_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Replies width={20} height={20}/>
            <Text style={styles.bottomIconText}>{post?.replies_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Reposts width={20} height={20}/>
            <Text style={styles.bottomIconText}>{post?.reposts_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Send width={21} height={21}/>
            <Text style={styles.bottomIconText}>{post?.send_count}</Text>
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

      <BottomSheetModal
        ref={bottomSheetPostRef}
        snapPoints={snapPointsPost}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContentPost}>
          <View style={styles.bottomSavePost}>
            <TouchableOpacity style={styles.bottomPostRow} onPress={() => save()} activeOpacity={1}>
              {isSave ? (
                <Text style={styles.bottomPostText}>Unsave</Text>
              ) : (
                <Text style={styles.bottomPostText}>Save</Text>
              )}
              <Save fill={isSave ? "#000" : "#ffffff"}/>
            </TouchableOpacity>
          </View>
          <View style={styles.bottomPost}>
            <TouchableOpacity style={styles.bottomPostRow} onPress={() => editPost()} activeOpacity={1}>
              <Text style={styles.bottomPostText}>Edit</Text>
              <EditPen />
            </TouchableOpacity>
            <View style={styles.bottomPostLine}/>
            <TouchableOpacity style={styles.bottomPostRow} onPress={() => confirmDeletePost()} activeOpacity={1}>
              <Text style={styles.bottomPostDelete}>Delete</Text>
              <Trash />
            </TouchableOpacity>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  )
}

const styles = StyleSheet.create({
  bottomContentPost: {
    paddingTop: 5,
    paddingHorizontal: 20,
  },
  bottomSavePost: {
    padding: 14,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    borderWidth: 1,
    backgroundColor: Colors.liteWhite,
    marginBottom: 12,
  },
  bottomPost: {
    padding: 14,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    borderWidth: 1,
    backgroundColor: Colors.liteWhite,
  },
  bottomPostLine: {
    borderColor: Colors.liteGray,
    borderTopWidth: 1,
    marginVertical: 10,
  },
  bottomPostRow: {
    flexDirection: 'row',
    alignContent: 'center',
    justifyContent: 'space-between',
  },
  bottomPostDelete: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: 'red',
    marginBottom: 5,
  },
  bottomPostText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 5,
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
    marginRight: 14,
    paddingLeft: 15,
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
    paddingLeft: 55,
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
