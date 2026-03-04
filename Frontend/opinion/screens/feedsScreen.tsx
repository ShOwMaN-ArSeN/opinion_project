import { useState, useCallback, useRef, useMemo } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, Image, RefreshControl, Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../shared/tokens';
import Feeds from '../assets/images/feeds';
import Chats from '../assets/images/chats';
import Plus from '../assets/images/plus';
import Likes from '../assets/images/likes';
import Profile from '../assets/images/profile';
import Search from '../assets/images/search';
import Align from '../assets/images/align';
import Logo from '../assets/images/logo';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';

import { Padding } from '../components/padding';


export function FeedsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef(null);
  const snapPointsFeeds = useMemo(() => ['30%'], []);
  const bottomSheetFeedsRef = useRef<BottomSheetModal>(null);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderBackdrop = useCallback((props) => (
		<BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.3} 
      pressBehavior="close" 
    />
  ), []);

  const headerComponent = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.menuIcon} onPress={() => {bottomSheetFeedsRef.current.present()}} activeOpacity={1}>
        <Align />
      </TouchableOpacity>
      <Logo />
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
    <View style={styles.container}>
      <Padding />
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
      
      <BottomSheetModal
        ref={bottomSheetFeedsRef}
        snapPoints={snapPointsFeeds}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomcontent}>
          <Text>Feeds</Text>
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomcontent: {
    padding: 40,
  },
  sheetBackground: {
    backgroundColor: Colors.white,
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
  },
  menuIcon: {
    paddingLeft: 3,
    paddingRight: 14,
    borderRadius: 12,
    paddingVertical: 4,
  },
  searchIcon: {
    paddingLeft: 14,
    paddingRight: 3,
    borderRadius: 12,
    paddingVertical: 4,
  },
});
