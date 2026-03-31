import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { useState, useEffect } from 'react';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import { Ionicons } from '@expo/vector-icons';
import Send from '../assets/images/send';
import Replies from '../assets/images/replies';
import Reposts from '../assets/images/reposts';
import Heart from '../assets/images/heart';
import { ScrollView } from 'react-native-gesture-handler';
import { Video } from 'expo-av';
import ImageView from "react-native-image-viewing";

const MediaItem = ({ media, photoMedia, setImageIndex, setVisible }) => {
  const uri = `${BASE_URL}${media.media_url}`;
  const [dims, setDims] = useState({ width: 280, height: 200 });
  const photoIndex = photoMedia.findIndex(
    m => m.media_url === media.media_url
  );

  const calculateDims = (w, h) => {
    const screenWidth = 250;
    const maxHeight = 300;
    const aspectRatio = w / h;
    let finalWidth = screenWidth;
    let finalHeight = screenWidth / aspectRatio;

    if (finalHeight > maxHeight) {
      finalHeight = maxHeight;
      finalWidth = maxHeight * aspectRatio;
    }
    setDims({ width: finalWidth, height: finalHeight });
  };

  useEffect(() => {
    if (media.media_type === 'photo') {
      Image.getSize(uri, (w, h) => calculateDims(w, h));
    }
  }, [uri]);

  if (media.media_type === 'video') {
    return (
      <Video
        source={{ uri }}
        style={[styles.mediaImage, { width: dims.width, height: dims.height }]}
        useNativeControls={true}
        isLooping={true}
        shouldPlay={false}
        isMuted={true}
        onReadyForDisplay={(event) => {
          const { width, height } = event.naturalSize;
          calculateDims(width, height);
        }}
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
      <Image
        source={{ uri }}
        style={[styles.mediaImage, { width: dims.width, height: dims.height }]}
      />
    </TouchableOpacity>
  );
};

export function UserPost({ post }) {
  const [visible, setVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const photoMedia = post?.media?.filter(m => m.media_type === "photo") || [];
  const images = photoMedia.map(m => ({
    uri: `${BASE_URL}${m.media_url}`
  }));

  return(
    <View style={styles.container}>
      <Image source={{uri: `${BASE_URL}${post?.users?.avatar_url}`}} style={styles.avatar}/>
      <View style={styles.flexOne}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.headerTextUsername}>{post?.users?.user_name}</Text>
            <Text style={styles.timestamp}>
              {new Date(post.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
            </Text>
          </View>
          <Ionicons name="ellipsis-horizontal" size={17} color={Colors.black} style={styles.moreIcon}/>
        </View>
                {/* {post?.content && (
                  <Text style={styles.contentText}>{post?.content}</Text>
                )} */}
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
            <Text style={styles.bottomIconText}>{post.likes_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Replies width={20} height={20}/>
            <Text style={styles.bottomIconText}>{post.replies_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Reposts width={20} height={20}/>
            <Text style={styles.bottomIconText}>{post.reposts_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Send width={21} height={21}/>
            <Text style={styles.bottomIconText}>{post.send_count}</Text>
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
  )
}

const styles = StyleSheet.create({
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
