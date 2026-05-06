import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Image, TextInput, Alert, DeviceEventEmitter } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { Colors } from '../shared/tokens';
import Camera from '../assets/images/camera';
import Galery from '../assets/images/galery';
import { useVideoPlayer, VideoView } from 'expo-video';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import * as ImagePicker from 'expo-image-picker';
import { Keyboard } from 'react-native';

const MediaItem = ({ item, onRemove }) => {
  const calculateSize = () => {
    const SCALE = 0.6;
    const screenWidth = 250;
    const maxHeight = 300;
    const aspectRatio = item.width / item.height;
    let finalWidth = screenWidth;
    let finalHeight = screenWidth / aspectRatio;
    if (finalHeight > maxHeight) {
      finalHeight = maxHeight;
      finalWidth = maxHeight * aspectRatio;
    }
    return { width: finalWidth * SCALE, height: finalHeight * SCALE };
  };

  const size = calculateSize();

  const player = useVideoPlayer(item.uri, (player) => {
    player.loop = true;
    player.muted = true;
    player.pause();
  });

  const RemoveButton = () => (
    <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
      <Ionicons name="close-circle" size={30} color={Colors.liteBlack} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.mediaContainer, { width: size.width, height: size.height }]}>
      {item.type === 'video' ? (
        <VideoView
          player={player}
          style={{ width: '100%', height: '100%', borderRadius: 15, marginRight: 8 }}
          allowsFullscreen={false}
          allowsPictureInPicture={true}
          nativeControls={false}
        />
      ) : (
        <Image source={{ uri: item.uri }} style={[styles.mediaImage, { width: '100%', height: '100%' }]} />
      )}
      <RemoveButton />
    </View>
  );
};
  
export function Reply({ visible, onClose, post }) {
  const [info, setInfo] = useState(null);
  const [text, setText] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [selectedImages, setSelectedImages] = useState([]);
  const scrollRef = useRef(null);
  const isPostDisabled = !text.trim() && selectedImages.length === 0;

  const removeImage = (indexToRemove) => {
    setSelectedImages(prev =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  const fetchInfo = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userInfoResponse = await fetch(`${BASE_URL}/users/info_post`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userInfoResponse.ok) { 
        const userInfo = await userInfoResponse.json(); 
        setInfo(userInfo); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const newreply = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const formData = new FormData();
      formData.append('content', text || '');
      if (selectedImages.length) {
        const sizesArray = selectedImages.map(img => ({ 
          w: img.width, 
          h: img.height 
        }));  
        formData.append('sizes', JSON.stringify(sizesArray));
        selectedImages.forEach((file, index) => {
          const uri = file.uri;
          const ext = uri.split('.').pop()?.toLowerCase() || 'jpg';
          const isVideo = ['mp4', 'mov', 'avi'].includes(ext);
          formData.append('media', {
            uri: uri,
            name: `file_${index}.${ext}`,
            type: isVideo ? `video/${ext}` : `image/${ext}`,
          } as any);
        });
      }
      const newReplyResponse = await fetch(`${BASE_URL}/users/new_reply/${post.post_id}`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (newReplyResponse.ok) {
        DeviceEventEmitter.emit('new_reply', { 
          post_id: post.post_id,
          replies_count: post.replies_count + 1 
        });
        DeviceEventEmitter.emit('new_post_reply');
        onClose();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const pickImagesAsync = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      allowsEditing: false,
      selectionLimit: 10,
      quality: 1,
    });
  
    if (!result.canceled) {
      const assets = result.assets.map(asset => ({
        uri: asset.uri,
        type: asset.type,
        width: asset.width,
        height: asset.height,
      }));
      setSelectedImages(assets);
    }
  };

  const takePhotoAsync = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const newMedia = {
        uri: asset.uri,
        type: asset.type,
        width: asset.width,
        height: asset.height,
      };
      setSelectedImages(prev => [...prev, newMedia]);
    }
  };

  const clean = () => {
    Alert.alert('Clean reply?', '', [
      {
        text: 'Cansel',
        style: 'cancel',
      },
      {
        text: 'Clean',
        style: 'destructive',
        onPress: () => {
          setText('');
          setSelectedImages([]);
        }
      }
    ]);
  };

  useEffect(() => {
    fetchInfo();
    const showSub = Keyboard.addListener('keyboardWillShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.headerModal}>
        <TouchableOpacity onPress={onClose} activeOpacity={1}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTextModal}>Reply</Text>
        <TouchableOpacity onPress={() => clean()} activeOpacity={1}>
          <Text style={styles.saveText}>Clean</Text>
        </TouchableOpacity>
      </View>
      <View>
        <View style={styles.topRow}>
          <Image source={{uri: `${BASE_URL}${info?.avatar_url}`}} style={styles.userPhoto}/>
          <View style={styles.center}>
            <Text style={styles.username}>{info?.user_name}</Text>
            <View style={styles.scrollContainer}>
              <ScrollView 
                showsVerticalScrollIndicator={true} 
                ref={scrollRef}
                keyboardShouldPersistTaps="handled"
              >
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false} 
                  keyboardShouldPersistTaps="handled"
                  style={styles.scrollMediaImage}
                  contentContainerStyle={styles.scrollContent}
                >
                  {selectedImages.map((item, index) => (
                    <MediaItem key={index} item={item} onRemove={() => removeImage(index)}/>
                  ))}
                </ScrollView>
                <TextInput 
                  keyboardAppearance="light"
                  autoCapitalize="sentences"
                  placeholder={`Reply to ${post.users.user_name}`}
                  style={styles.fieldText} 
                  placeholderTextColor={Colors.gray} 
                  value={text} 
                  maxLength={250}
                  onChangeText={(text) => {setText(text)}}
                  multiline
                  autoFocus={true}
                  scrollEnabled={false}
                  onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                />
              </ScrollView>
            </View>
          </View>
        </View>
        <View style={styles.icons}>
          <TouchableOpacity style={styles.icon} onPress={() => pickImagesAsync()} activeOpacity={1}>
            <Galery />
          </TouchableOpacity>
          <TouchableOpacity style={styles.icon} onPress={() => takePhotoAsync()} activeOpacity={1}>
            <Camera />
          </TouchableOpacity>
        </View>
        <View style={styles.box} />
      </View>
      <View style={[styles.absoluteBottomRow, { bottom: keyboardHeight > 0 ? keyboardHeight : 20 } ]}>
        <Text style={styles.bottomRowText}>If your profile is public, all users can view, likes, replies, reposts and shares this post.</Text>
        <TouchableOpacity style={[styles.post, isPostDisabled && styles.postDisabled]} activeOpacity={1} onPress={() => !isPostDisabled && newreply()} disabled={isPostDisabled}>
          <Text style={styles.postText}>Post</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    maxHeight: 290,
  },
  mediaContainer: {
    marginRight: 8,
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  mediaImage: {
    borderRadius: 15,
  },
  scrollMediaImage: {
    marginTop: 5,
  },
  scrollContent: {
  },
  absoluteBottomRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 6,
    backgroundColor: Colors.white,
  },
  bottomRowText: {
    width: '73%',
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  post: {
    width: '26%',
    backgroundColor: Colors.black,
    borderRadius: 16,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postDisabled: {
    width: '26%',
    backgroundColor: Colors.liteBlack,
    borderRadius: 16,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postText: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
    letterSpacing: 0.5,
  },
  icons: {
    flexDirection: 'row',
    gap: 12,
    marginLeft: 68,
  },
  icon: {
    padding: 5,
    borderRadius: 10,
  },
  center: {
    flex: 1,
  },
  box: {
    borderBottomColor: Colors.liteGray,
    borderBottomWidth: 1,
    paddingBottom: 8,
    marginHorizontal: 12,
  },
  topRow: {
    flexDirection: 'row',
    paddingBottom: 12,
    paddingHorizontal: 12,
    marginTop: 15,
    gap: 12,
    alignItems: 'center',
  },
  userPhoto: {
    width: 50,
    height: 50,
    borderRadius: 50,
    alignSelf: 'flex-start'
  },
  username: {
    fontSize: 16,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  headerModal: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 2,
    paddingTop: 4,
    paddingBottom: 9,
    marginTop: 15,
  },
  headerTextModal: {
    margin: 'auto',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  fieldText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  formModal: {
    marginTop: 20,
    borderRadius: 14,
    borderColor: Colors.liteGray,
    backgroundColor: Colors.liteWhite,
    borderWidth: 1,
    padding: 14,
  },
  saveText: {
    fontSize: 15,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
    marginRight: 12,
  },
  backText: {
    fontSize: 15,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
    marginLeft: 12,
  },
});
