import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Switch } from 'react-native';
import { Colors } from '../shared/tokens';
import Back from '../assets/images/back'
import { Padding } from '../components/padding';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import * as ImagePicker from 'expo-image-picker';
import { Host, Toggle } from '@expo/ui/swift-ui';

export function EditProfileScreen({ navigation }) {
  const [info, setInfo] = useState(null);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [isOn, setIsOn] = useState(null);

  const toggleSwitch = () => setIsOn(previousState => !previousState);

  const fetchUserInfo = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userInfoResponse = await fetch(`${BASE_URL}/users/user_info`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userInfoResponse.ok) { 
        const userInfoData = await userInfoResponse.json(); 
        setInfo(userInfoData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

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
        formData.append('avatar', {uri: selectedImage} as any);
      }
      const updateUserInfoResponse = await fetch(`${BASE_URL}/users/update_user_info`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (updateUserInfoResponse.ok) {
        navigation.goBack();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const openEditField = (screen, field, value) => {
    navigation.navigate(screen, {
      initial: value,
      onSave: (newValue) => {
        setInfo(prev => ({
          ...prev,
          [field]: newValue,
        }));
      },
    });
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

  useEffect(() => {
    fetchUserInfo();
  }, []);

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
            <TouchableOpacity style={styles.elementimageBox}onPress={() => openEditField('editName', 'name', info?.name)} activeOpacity={1}>
              <Text style={styles.fieldHeaderText}>Name</Text>
              <Text style={styles.fieldText}>{info?.name}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.changePhoto} onPress={() => pickImageAsync()} activeOpacity={1}>
              <Image source={{ uri: selectedImage ? selectedImage : info?.avatar_url ? `${BASE_URL}${info.avatar_url}` : undefined }} style={styles.avatar}/>
            </TouchableOpacity>
          </View>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openEditField('editUsername', 'user_name', info?.user_name)} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Uresname</Text>
            <Text style={styles.fieldText}>{info?.user_name}</Text>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openEditField('editBio', 'biography', info?.biography)} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Biography</Text>
            <Text style={styles.fieldText}>{info?.biography}</Text>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openEditField('editLink', 'link', info?.link)} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Link</Text>
            <Text style={styles.fieldText}>{info?.link}</Text>
          </TouchableOpacity>
          <View style={styles.lineForm}/>
          <TouchableOpacity style={styles.elementForm} onPress={() => openEditField('editBaseIn', 'based_in', info?.based_in)} activeOpacity={1}>
            <Text style={styles.fieldHeaderText}>Based in</Text>
            <Text style={styles.fieldText}>{info?.based_in}</Text>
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
                  thumbColor={Colors.liteWhite}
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
  avatar: {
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
    fontSize: 21,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  saveText: {
    fontSize: 16,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    marginRight: 12,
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