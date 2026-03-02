import { useState, useCallback, useRef, useMemo } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Plus from '../assets/images/plus';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import Search from '../assets/images/search';
import Align from '../assets/images/align';
import { AddOpineButton } from '../components/addOpineButton'

export function OpineScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef(null);
  const snapPoints = useMemo(() => ['40%'], []); 
  const bottomSheetRef = useRef(null);

  const refresh = useCallback(() => {
    flatListRef.current?.scrollToOffset({
      offset: 0,
      animated: true,
    });
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  // const renderBackdrop = useCallback((props) => (
  //   <BottomSheetBackdrop
  //     {...props}
  //     appearsOnIndex={5}
  //     disappearsOnIndex={-1}
  //     pressBehavior="close"
  //     opacity={0.01}
  //   />
  // ), []);

  const headerComponent = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.menuIcon} onPress={() => {bottomSheetRef.current.expand()}} activeOpacity={1}>
        <Align />
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoIcon} onPress={refresh} activeOpacity={1}>
        <Image source={require('../assets/images/logo.png')} style={styles.logoRefreshButtom} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.searchIcon} onPress={() => {navigation.navigate('search')}} activeOpacity={1}>
        <Search />
      </TouchableOpacity>
    </View>
  );

  const messages = Array.from({ length: 100 }, (_, i) => ({
    id: i.toString(),
    text: `Opine${i}`,
  }));

  return (
    <GestureHandlerRootView>
      <View style={styles.container}>
        <FlatList
          contentContainerStyle={{ flexGrow: 1 }}
          ref={flatListRef}
          style={styles.flexOne}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.content}>
              <Text>{item.text}</Text>
            </View>
          )}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={headerComponent}
          stickyHeaderIndices={[0]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
          }
        />

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.bottomIcon}>
            <Posts fill={"#000"} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {navigation.replace('chats')}} style={styles.bottomIcon}>
            <Chats />
          </TouchableOpacity>
          <AddOpineButton navigation={navigation} />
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
          // backdropComponent={renderBackdrop}
          backgroundStyle={{ backgroundColor: Colors.liteGray }}
        >
          <BottomSheetView style={styles.feeds}>
            <View></View>
          </BottomSheetView>
        </BottomSheet>


      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  feeds: {
    // flex: 1,
    // alignItems: 'center',
    // padding: 50,
  },
  flexOne: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: Colors.white,
  },
  messagesText: {
    fontSize: 33,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  logoRefreshButtom: {
    width: 30,
    height: 30,
  },
  logoIcon: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  menuIcon: {
    paddingLeft: 3,
    paddingRight: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  searchIcon: {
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
  text: {
    fontSize: 40,
  },
});
