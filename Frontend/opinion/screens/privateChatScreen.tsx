import { useState, useEffect, useRef, useMemo } from 'react';
import { Button, StyleSheet, Text, View, TouchableOpacity, Image, TextInput, FlatList, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { Colors } from '../shared/tokens';
import More from '../assets/images/more'
import Back from '../assets/images/back'
import Clip from '../assets/images/clip'
import Plain from '../assets/images/plain'

export function PrivateChatScreen({ navigation }) {
  const [enterMassege, setEnterMassege] = useState('');
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const snapPoints = useMemo(() => ['30%'], []); 
  const bottomSheetRef = useRef(null);

  useEffect(() => {
    const showPlain = Keyboard.addListener('keyboardWillShow', () => {
      setKeyboardVisible(true); 
    });
    const hidePlain = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardVisible(false); 
    });
    return () => {
      showPlain.remove();
      hidePlain.remove();
    };
  }, []);

  const messages = Array.from({ length: 10 }, (_, i) => ({
    id: i.toString(),
    text: `Massege${i}`,
  }));

  return (
    <View style={styles.container}>
      <GestureHandlerRootView>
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
                  <Text style={styles.name}>Nikita Romanchik</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreIcon} onPress={() => {bottomSheetRef.current.expand()}} activeOpacity={1}>
            <More />
          </TouchableOpacity>
        </View>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flexOne} keyboardVerticalOffset={17}>
          <View style={styles.flexOne}>
            <FlatList
              contentContainerStyle={{ flexGrow: 1 }}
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
              <View style={styles.sendMessage}>
                <TextInput
                  value={enterMassege}
                  onChangeText={setEnterMassege}
                  multiline={true}
                  style={styles.enterMessageField}
                  placeholder="Message..."
                  maxLength={100}
                  placeholderTextColor={Colors.gray}
                />
                {isKeyboardVisible && (
                  <Plain />
                )}
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>



        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          index={-1}
          enablePanDownToClose={true}
          backgroundStyle={{ backgroundColor: Colors.liteGray }}
        >
          <BottomSheetView style={styles.contentContainer}>
            <Text>Write message</Text>
          </BottomSheetView>
        </BottomSheet>



      </GestureHandlerRootView>
    </View>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    padding: 36,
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
    paddingBottom: 5,
  },
  headerIconBack: {
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  moreIcon: {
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
    flexDirection: 'row',
    gap:5,
    paddingTop: 5,
    paddingBottom: 35,
    paddingHorizontal: 13,
    backgroundColor: Colors.white,
  },
  clipIcon: {
    width: 40,
    height: 40,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.liteGray,
  },
  sendMessage: {
    flex: 1,
    borderRadius: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.liteGray,
    alignItems: 'center',
    paddingRight: 10,
  },
  enterMessageField: {
    backgroundColor: Colors.liteGray,
    borderRadius: 50,
    paddingHorizontal: 15,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
    width: '89%',
  },
});
