import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, TextInput, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors } from '../shared/tokens';
import More from '../assets/images/more'
import Back from '../assets/images/back'
import Clip from '../assets/images/clip'

export function PrivateChatScreen({ navigation }) {
  const [enterMassege, setEnterMassege] = useState('');

  const messages = Array.from({ length: 170 }, (_, i) => ({
    id: i.toString(),
    text: `Massege${i}`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={styles.profileLink}>
            <Image source={require('../assets/images/avatar.jpg')} style={styles.profileLinkAvatar}/>
            <View style={styles.profileLinkInfo}>
              <View>
                <Text style={styles.userName}>nikitaromanchik</Text>
                <Text style={styles.name}>Nikit04ka</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerIconMore} onPress={() => {}} activeOpacity={1}>
          <More />
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flexOne} keyboardVerticalOffset={17}>
        <View style={styles.flexOne}>
          <FlatList
            style={styles.flexOne}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.content}>
                <Text>{item.text}</Text>
              </View>
            )}
            inverted
            showsVerticalScrollIndicator={false}
          />
          <View style={styles.enterMessage}>
            <TouchableOpacity style={styles.clipIcon} onPress={() => {}} activeOpacity={1}>
              <Clip />
            </TouchableOpacity>
            <TextInput
              value={enterMassege}
              onChangeText={setEnterMassege}
              multiline={true}
              style={styles.enterMessageField}
              placeholder="Message..."
              placeholderTextColor={Colors.gray}
            />
          </View>
        </View>
      </KeyboardAvoidingView> 
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingBottom: 5,
  },
  headerIconBack: {
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  headerIconMore: {
    paddingLeft: 1,
    borderRadius: 12,
  },
  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileLinkAvatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 5,
  },
  profileLinkInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  flexOne: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  enterMessage: {
    height: 80,
    flexDirection: 'row',
    gap:5,
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    paddingTop: 5,
    paddingBottom: 35,
    paddingHorizontal: 13,
  },
  clipIcon: {
    width: 40,
    height: 40,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.liteGray,
  },
  enterMessageField: {
    flexDirection: 'row',
    backgroundColor: Colors.liteGray,
    borderRadius: 50,
    paddingHorizontal: 15,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
    flex: 1,
  },
});
