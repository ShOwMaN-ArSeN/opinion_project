import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, RefreshControl  } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import Pencile from '../assets/images/pencile'
import { ChatsBaner } from '../components/chatsBaner'
import { SearchField } from '../components/searchField'
import { Chat } from '../components/chat'
import { AddOpineButton } from '../components/addOpineButton'

export function ChatsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const snapPoints = useMemo(() => ['99%'], []); 
  const bottomSheetRef = useRef(null);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <View style={styles.container}>
      <GestureHandlerRootView>
        <View style={styles.header}>
          <Text style={styles.messagesText}>Messages</Text>
          <TouchableOpacity style={styles.pencilIcon} onPress={() => {bottomSheetRef.current.expand()}} activeOpacity={1}>
            <Pencile />
          </TouchableOpacity>
        </View>
        <ScrollView
          contentContainerStyle={{flexGrow: 1}}
          showsVerticalScrollIndicator={false} 
          decelerationRate="normal"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
          }
        >
          <View style={styles.content}>
            <SearchField />
            <Chat navigation={navigation}/>
          </View>
        </ScrollView>
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.bottomIcon} onPress={() => {navigation.replace('opine')}}>
            <Posts />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon}>
            <Chats fill={"#000"} stroke={"#ffffff"}/>
          </TouchableOpacity>
          <AddOpineButton />
          <TouchableOpacity onPress={() => {navigation.replace('likes')}} style={styles.bottomIcon}>
            <Activity />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {navigation.replace('profile')}} style={styles.bottomIcon}>
            <Profile />
          </TouchableOpacity>
        </View>
        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          index={-1}
          enablePanDownToClose={true}
          backgroundStyle={{ backgroundColor: Colors.liteGray }}
          handleStyle={{
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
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
  content: {
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  messagesText: {
    fontSize: 33,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  pencilIcon: {
    paddingLeft: 14,
    paddingRight: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
    paddingTop: 5,
    paddingBottom: 28,
  },
  bottomIcon: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
});

