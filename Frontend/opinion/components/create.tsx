import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image, TextInput, Alert } from 'react-native';
import { Colors } from '../shared/tokens';
import Camera from '../assets/images/camera';
import Galery from '../assets/images/galery';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Keyboard } from 'react-native';

export function Create({ visible, onClose }) {
  const [info, setInfo] = useState(null);
  const [text, setText] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const inputRef = useRef(null);

  const fetchInfo = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userInfoResponse = await fetch(`${BASE_URL}/users/info_add_post`, {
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

  const clean = () => {
    Alert.alert('Clean post?', '', [
      {
        text: 'Cansel',
        style: 'cancel',
      },
      {
        text: 'Clean',
        style: 'destructive',
        onPress: () => {
          setText('');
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
  }, []);

  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 10);
    }
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.headerModal}>
        <TouchableOpacity onPress={onClose} activeOpacity={1}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTextModal}>New post</Text>
        <TouchableOpacity onPress={() => clean()} activeOpacity={1}>
          <Text style={styles.saveText}>Clean</Text>
        </TouchableOpacity>
      </View> 
      <View style={styles.content}>
        <View style={styles.box}>
          <View style={styles.topRow}>
            <Image source={{uri: `${BASE_URL}${info?.avatar_url}`}} style={styles.userPhoto}/>
            <View style={styles.center}>
              <Text style={styles.username}>{info?.user_name}</Text>
              <TextInput 
                keyboardAppearance="light"
                placeholder="What's new?"
                style={styles.fieldText} 
                placeholderTextColor={Colors.gray} 
                ref={inputRef}
                value={text} 
                maxLength={250}
                onChangeText={(text) => {setText(text)}}
                multiline
              />
            </View>
          </View>
          <View style={styles.icons}>
            <TouchableOpacity style={styles.icon} onPress={() => {}} activeOpacity={1}>
              <Galery />
            </TouchableOpacity>
            <TouchableOpacity style={styles.icon} onPress={() => {}} activeOpacity={1}>
              <Camera />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={[styles.absoluteBottomRow, { bottom: keyboardHeight > 0 ? keyboardHeight : 20 } ]}>
        <Text style={styles.bottomRowText}>If your profile is public, all users can view, likes, replies, reposts and shares this post.</Text>
        <TouchableOpacity style={styles.post} activeOpacity={1}>
          <Text style={styles.postText}>Post</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  absoluteBottomRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 8,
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
  postText: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
  },
  icons: {
    flexDirection: 'row',
    gap: 12,
    marginLeft: 56,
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
  },
  topRow: {
    flexDirection: 'row',
    paddingBottom: 12,
    marginTop: 20,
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
    fontSize: 19,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  fieldText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
    maxHeight: 200,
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
  content: {
    paddingHorizontal: 12,
  },
});
