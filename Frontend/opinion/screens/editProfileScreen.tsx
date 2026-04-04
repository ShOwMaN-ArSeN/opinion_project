import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Switch, Modal, DeviceEventEmitter, TextInput } from 'react-native';
import { Colors } from '../shared/tokens';
import Back from '../assets/images/back'
import { Padding } from '../components/padding';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import * as ImagePicker from 'expo-image-picker';

export function EditProfileScreen({ navigation, route }) {
  const [info, setInfo] = useState(route.params.profile);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [isOn, setIsOn] = useState(null);
  const [isVisibleName, setIsVisibleName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [isVisibleUsername, setIsVisibleUsername] = useState(false);
  const [tempUsername, setTempUsername] = useState('');
  const [isVisibleBio, setIsVisibleBio] = useState(false);
  const [tempBio, setTempBio] = useState('');
  const [isVisibleLink, setIsVisibleLink] = useState(false);
  const [tempLink, setTempLink] = useState('');
  const [isVisibleBacedIn, setIsVisibleBacedIn] = useState(false);
  const [tempBacedIn, setTempBacedIn] = useState('');

  const openModalName = () => {
    setTempName(info?.name || '');
    setIsVisibleName(true);
  };

  const saveName = () => {
    setInfo(prev => ({ ...prev, name: tempName }));
    setIsVisibleName(false);
  };

  const openModalUsername = () => {
    setTempUsername(info?.user_name || '');
    setIsVisibleUsername(true);
  };

  const saveUsername = () => {
    setInfo(prev => ({ ...prev, user_name: tempUsername }));
    setIsVisibleUsername(false);
  };

  const openModalBio = () => {
    setTempBio(info?.biography || '');
    setIsVisibleBio(true);
  };

  const saveBio = () => {
    setInfo(prev => ({ ...prev, biography: tempBio }));
    setIsVisibleBio(false);
  };

  const openModalLink = () => {
    setTempLink(info?.link || '');
    setIsVisibleLink(true);
  };

  const saveLink = () => {
    setInfo(prev => ({ ...prev, link: tempLink }));
    setIsVisibleLink(false);
  };

  const openModalBacedIn = () => {
    setTempBacedIn(info?.based_in || '');
    setIsVisibleBacedIn(true);
  };

  const saveBacedIn = () => {
    setInfo(prev => ({ ...prev, based_in: tempBacedIn }));
    setIsVisibleBacedIn(false);
  };

  const toggleSwitch = () => setIsOn(previousState => !previousState);

  // const fetchUserInfo = async () => {
  //   try {
  //     const accessToken = await SecureStore.getItemAsync('access_token');
  //     const userInfoResponse = await fetch(`${BASE_URL}/users/user_info`, {
  //       headers: { 'Authorization': `Bearer ${accessToken}`}
  //     });
  //     if (userInfoResponse.ok) { 
  //       const userInfoData = await userInfoResponse.json(); 
  //       setInfo(userInfoData); 
  //     }
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const updateUserInfo = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const formData = new FormData();
      formData.append('name', info?.name || '');
      formData.append('user_name', info?.user_name || '');
      formData.append('biography', info?.biography || '');
      formData.append('link', info?.link || '');
      formData.append('based_in', info?.based_in || '');
      formData.append('is_private', isOn ? 'true' : 'false');
      if (selectedImage) {
        const filename = selectedImage.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('avatar', {
          uri: selectedImage,
          name: filename,
          type: type,
        } as any);
      }
      const updateUserInfoResponse = await fetch(`${BASE_URL}/users/update_user_info`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (updateUserInfoResponse.ok) {
        if(selectedImage) {
          DeviceEventEmitter.emit('edit_profile_avatar');
        }
        DeviceEventEmitter.emit('edit_profile');
        navigation.goBack();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const pickImageAsync = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  // useEffect(() => {
  //   fetchUserInfo();
  // }, []);

  useEffect(() => {
    if (info) {
      setIsOn(info.is_private);
    }
  }, [info]);

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Edit profile</Text>
        <TouchableOpacity onPress={() => updateUserInfo()} activeOpacity={1}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View> 
      <View style={styles.line}/>
      <View style={styles.content}>
        <View style={styles.form}>
          <View style={styles.imageBox}>
            <TouchableOpacity style={styles.elementimageBox} onPress={() => openModalName()} activeOpacity={1}>
              <Text style={styles.fieldHeaderText}>Name</Text>
              <Text style={styles.fieldText}>{info?.name}</Text>
              <Modal visible={isVisibleName} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsVisibleName(false)}>
                <View style={styles.headerModal}>
                  <TouchableOpacity onPress={() => setIsVisibleName(false)} activeOpacity={1}>
                    <Text style={styles.backText}>Back</Text>
                  </TouchableOpacity>
                  <Text style={styles.headerTextModal}>Edit name</Text>
                  <TouchableOpacity onPress={() => saveName()} activeOpacity={1}>
                    <Text style={styles.saveText}>Done</Text>
                  </TouchableOpacity>
                </View> 
                <View style={styles.content}>
                  <View style={styles.formModal}>
                    <Text style={styles.fieldHeaderText}>Name</Text>
                    <TextInput 
                      keyboardAppearance="light"
                      placeholder="Write a name..."
                      style={styles.fieldTextModal} 
                      placeholderTextColor={Colors.gray} 
                      autoFocus={true} 
                      value={tempName} 
                      maxLength={50}
                      onChangeText={(text) => {setTempName(text)}}
                    />
                  </View>
                </View>
              </Modal>
            </TouchableOpacity>
            <TouchableOpacity style={styles.changePhoto} onPress={() => pickImageAsync()} activeOpacity={1}>
              <Image source={{ uri: selectedImage ? selectedImage : info?.avatar_url ? `${BASE_URL}${info?.avatar_url}` : undefined }} style={styles.userPhoto}/>
            </TouchableOpacity>
          </View>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openModalUsername()} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Uresname</Text>
            <Text style={styles.fieldText}>{info?.user_name}</Text>
            <Modal visible={isVisibleUsername} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsVisibleUsername(false)}>
              <View style={styles.headerModal}>
                <TouchableOpacity onPress={() => setIsVisibleUsername(false)} activeOpacity={1}>
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTextModal}>Edit username</Text>
                <TouchableOpacity onPress={() => saveUsername()} activeOpacity={1}>
                  <Text style={styles.saveText}>Done</Text>
                </TouchableOpacity>
              </View> 
              <View style={styles.content}>
                <View style={styles.formModal}>
                  <Text style={styles.fieldHeaderText}>Username</Text>
                  <TextInput 
                    keyboardAppearance="light"
                    placeholder="Write a username..."
                    style={styles.fieldTextModal} 
                    placeholderTextColor={Colors.gray} 
                    autoFocus={true} 
                    value={tempUsername} 
                    maxLength={30}
                    onChangeText={(text) => {setTempUsername(text)}}
                  />
                </View>
              </View>
            </Modal>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openModalBio()} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Biography</Text>
            <Text style={styles.fieldText}>{info?.biography}</Text>
            <Modal visible={isVisibleBio} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsVisibleBio(false)}>
              <View style={styles.headerModal}>
                <TouchableOpacity onPress={() => setIsVisibleBio(false)} activeOpacity={1}>
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTextModal}>Edit biography</Text>
                <TouchableOpacity onPress={() => saveBio()} activeOpacity={1}>
                  <Text style={styles.saveText}>Done</Text>
                </TouchableOpacity>
              </View> 
              <View style={styles.content}>
                <View style={styles.formModal}>
                  <Text style={styles.fieldHeaderText}>Biography</Text>
                  <TextInput 
                    keyboardAppearance="light"
                    placeholder="Write a biography..."
                    style={styles.fieldTextModal} 
                    placeholderTextColor={Colors.gray} 
                    autoFocus={true} 
                    value={tempBio} 
                    onChangeText={(text) => {setTempBio(text)}}
                  />
                </View>
              </View>
            </Modal>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openModalLink()} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Link</Text>
            <Text style={styles.fieldText}>{info?.link}</Text>
            <Modal visible={isVisibleLink} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsVisibleLink(false)}>
              <View style={styles.headerModal}>
                <TouchableOpacity onPress={() => setIsVisibleLink(false)} activeOpacity={1}>
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTextModal}>Edit link</Text>
                <TouchableOpacity onPress={() => saveLink()} activeOpacity={1}>
                  <Text style={styles.saveText}>Done</Text>
                </TouchableOpacity>
              </View> 
              <View style={styles.content}>
                <View style={styles.formModal}>
                  <Text style={styles.fieldHeaderText}>Link</Text>
                  <TextInput 
                    keyboardAppearance="light"
                    placeholder="Url..."
                    style={styles.fieldTextModal} 
                    placeholderTextColor={Colors.gray} 
                    autoFocus={true} 
                    value={tempLink}
                    onChangeText={(text) => {setTempLink(text)}}
                  />
                </View>
              </View>
            </Modal>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openModalBacedIn()} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Based in</Text>
            <Text style={styles.fieldText}>{info?.based_in}</Text>
            <Modal visible={isVisibleBacedIn} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsVisibleBacedIn(false)}>
              <View style={styles.headerModal}>
                <TouchableOpacity onPress={() => setIsVisibleBacedIn(false)} activeOpacity={1}>
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTextModal}>Edit based in</Text>
                <TouchableOpacity onPress={() => saveBacedIn()} activeOpacity={1}>
                  <Text style={styles.saveText}>Done</Text>
                </TouchableOpacity>
              </View> 
              <View style={styles.content}>
                <View style={styles.formModal}>
                  <Text style={styles.fieldHeaderText}>Based in</Text>
                  <TextInput 
                    keyboardAppearance="light"
                    placeholder="Write a base in..."
                    style={styles.fieldTextModal} 
                    placeholderTextColor={Colors.gray} 
                    autoFocus={true} 
                    value={tempBacedIn} 
                    maxLength={30}
                    onChangeText={(text) => {setTempBacedIn(text)}}
                  />
                </View>
              </View>
            </Modal>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <View style={styles.privacy}>
            <Text style={styles.fieldHeaderText}>Profile privacy</Text>
            <View style={styles.privacyChange}>
              <Text style={styles.privacyText}>If you switch to private, only followers can see your posts, replies and reposts. New followers can join only after you approve their follow request.</Text>
              <View style={styles.privacyChangeToggle}>
                <Text style={styles.privacyChangeText}>{isOn ? 'Private' : 'Public'}</Text>
                <Switch
                  trackColor={{ false: Colors.white, true: Colors.black }}
                  thumbColor={Colors.white}
                  onValueChange={toggleSwitch}
                  value={isOn}
                  style={styles.toggle}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  fieldTextModal: {
    height: 30,
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
    marginBottom: 4,
  },
  formModal: {
    marginTop: 20,
    borderRadius: 14,
    borderColor: Colors.liteGray,
    backgroundColor: Colors.liteWhite,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  form: {
    marginTop: 30,
    borderRadius: 14,
    borderColor: Colors.liteGray,
    borderWidth: 1,
    paddingHorizontal: 14,
    backgroundColor: Colors.liteWhite,
  },
  imageBox: {
    marginVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  elementimageBox: {
    flex: 1,
  },
  userPhoto: {
    width: 63,
    height: 63,
    borderRadius: 50,
  },
  changePhoto: {
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  changePhotoText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  privacy: {
    marginVertical: 12,
  },
  privacyChange: {
    flexDirection: 'row',
  },
  privacyText: {
    width: '73%',
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  privacyChangeText: {
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
    marginTop: 6,
  },
  privacyChangeToggle: {
    width: '28%',
    alignItems: 'center',
  },
  toggle: {
    margin: 'auto',
  },
  elementForm: {
    marginVertical: 12,
  },
  fieldHeaderText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 4,
  },
  fieldText: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
    marginBottom: 4,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingTop: 4,
    paddingBottom: 9,
  },
  headerIconBack: {
    paddingRight: 14,
    paddingLeft: 3,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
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
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  lineForm: {
    borderColor: Colors.liteGray,
    borderTopWidth: 1,
    marginVertical: 4,
  },
});