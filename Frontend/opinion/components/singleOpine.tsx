import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Modal, Pressable } from 'react-native';
import { useState, useEffect } from 'react';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import { Ionicons } from '@expo/vector-icons';
import Send from '../assets/images/send';
import Replies from '../assets/images/replies';
import Reposts from '../assets/images/reposts';
import Heart from '../assets/images/heart';
import { ScrollView } from 'react-native-gesture-handler';
import { Video, ResizeMode } from 'expo-av';

const MediaItem = ({ media }) => {
  const uri = `${BASE_URL}${media.media_url}`;
  const [dims, setDims] = useState({ width: 280, height: 200 });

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
        useNativeControls={false}
        resizeMode={ResizeMode.COVER}
        isLooping
        shouldPlay={true}
        onReadyForDisplay={(event) => {
          const { width, height } = event.naturalSize;
          calculateDims(width, height);
        }}
      />
    );
  }
  return (
    <Image 
      source={{ uri }} 
      style={[styles.mediaImage, { width: dims.width, height: dims.height }]} 
    />
  );
};

export function Opine({ opine }) {
  return(
    <View style={styles.container}>
      <Image source={{uri: `${BASE_URL}${opine.users.avatar_url}`}} style={styles.avatar}/>
      
      <View style={styles.flexOne}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.headerTextUsername}>{opine.users.user_name}</Text>
            <Text style={styles.timestamp}>
              {new Date(opine.created_at).toLocaleDateString('en-US', {day: 'numeric', month: 'short'})}
            </Text>
          </View>
          <Ionicons name="ellipsis-horizontal" size={17} color={Colors.black} style={styles.moreIcon}/>
        </View>

        <Text style={styles.contentText}>{opine.content}</Text>
        
        {opine.media && opine.media.length > 0 && (
          <View style={styles.mediaWrapper}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={styles.scrollMediaImage}
              contentContainerStyle={styles.scrollContent}
            >
              {opine.media.map((item, index) => (
                <MediaItem 
                  key={index} 
                  media={item}
                />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.activity}>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Heart width={21} height={21}/>
            <Text style={styles.bottomIconText}>{opine.likes_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Replies width={20} height={20}/>
            <Text style={styles.bottomIconText}>{opine.replies_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Reposts width={20} height={20}/>
            <Text style={styles.bottomIconText}>{opine.reposts_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon} activeOpacity={1} onPress={() => {}}>
            <Send width={21} height={21}/>
            <Text style={styles.bottomIconText}>{opine.send_count}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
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
    marginBottom: 8,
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
    marginRight: 10,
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
