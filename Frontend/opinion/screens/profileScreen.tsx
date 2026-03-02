import { useState, useCallback, useRef, useMemo } from 'react';
import { StyleSheet, Text, FlatList, RefreshControl, Image, ScrollView, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import SideMenu from '../assets/images/sideMenu';
import Analitycs from '../assets/images/analytics';
import { ProfileInfo } from '../components/profileInfo'
import { AddOpineButton } from '../components/addOpineButton'
import { ProfileButton } from '../components/profileButton';
import { ProfileCarousel } from '../components/profileCarousel';

export function ProfileScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const snapPoints = useMemo(() => ['99%'], []); 
  const bottomSheetRef = useRef(null);
  const [currentPage, setCurrentPage] = useState('opine');
  const flatListRef = useRef(null);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const carouselPress = (page) => {
    setCurrentPage(page);
    flatListRef.current.scrollToOffset({ offset: 0, animated: true });
  };

  const renderItem = ({ item }) => {
    if(item.id === 'carousel') 
      return <ProfileCarousel active={currentPage} onPress={carouselPress} />
    else 
      return <Text style={styles.text}>{item.title}</Text>; //МЕНЯТЬ
  };

  const headerComponent = () => (
    <View>
      <View style={styles.header}>
        <TouchableOpacity style={styles.analitycsIcon} onPress={() => {navigation.navigate('analytics')}} activeOpacity={1}>
          <Analitycs />
        </TouchableOpacity>
        <TouchableOpacity style={styles.sideMenuIcon} onPress={() => {navigation.navigate('settings')}} activeOpacity={1}>
          <SideMenu />
        </TouchableOpacity>
      </View>
      <View style={styles.profileInfoHeader}>
        <View style={styles.profileText}>
        <Text style={styles.fullName}>Nikita Romanchik</Text>
        <Text style={styles.userName}>nikitaromanchik</Text>
        </View>
        <Image source={require('../assets/images/avatar.jpg')} style={styles.userAvatar}/>
      </View>
      <Text style={styles.biography}>A highly caffeine-dependent lifestyle</Text>
      <View style={styles.profileLinks}>
        <TouchableOpacity onPress={() => {bottomSheetRef.current.expand()}} activeOpacity={1}>
          <Text style={styles.profileLinksText}>34 followers</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {}} activeOpacity={1}>
          <Text style={styles.profileLinksText}>t.me/nikit04ka</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.profileButton}>
        <ProfileButton title={'Edit profile'} onPress={() => {navigation.navigate('editProfile')}}/>
        <ProfileButton title={'Share profile'} />
      </View>
    </View>
  );

  const carouselItem = { id: 'carousel', type: 'carousel' };  //МЕНЯТЬ
  const contentData = Array(30).fill(0).map((_, i) => ({   
    id: `${currentPage}-${i}`,
    type: 'post',
    title: `${currentPage}${i}`,
  }));
  const fullData = [carouselItem, ...contentData];

  return (
    <View style={styles.container}>
      <GestureHandlerRootView>
        <FlatList
          ref={flatListRef}
          style={styles.content}
          data={fullData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={headerComponent}
          stickyHeaderIndices={[1]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
          }
          // onEndReached={() => {}}
          // onEndReachedThreshold={0.5}
        />


        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.bottomIcon}>
            <Posts onPress={() => {navigation.replace('opine')}} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {navigation.replace('chats')}} style={styles.bottomIcon}>
            <Chats />
          </TouchableOpacity> 
          <AddOpineButton navigation={navigation} />
          <TouchableOpacity onPress={() => {navigation.replace('likes')}} style={styles.bottomIcon}>
            <Activity />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomIcon}>
            <Profile fill={"#000"} />
          </TouchableOpacity>
        </View>

        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          index={-1}
          enablePanDownToClose={true}
          backgroundStyle={{ backgroundColor: Colors.liteGray }}
        >
          <BottomSheetView style={styles.bottomCarousel}>
            <Text>Followers</Text>
          </BottomSheetView>
        </BottomSheet>

      </GestureHandlerRootView>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomCarousel: {
    flex: 1,
    alignItems: 'center',
    padding: 50,
  },



  profileInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileText: {
    width: '77%',
  },
  userAvatar: {
    width: 63,
    height: 63,
    borderRadius: 50,
  },
  fullName: {
    fontSize: 23,
    fontFamily: 'openSansBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  biography: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
    marginTop: 10,
  },
  profileLinksText: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  profileLinks: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    paddingHorizontal: 12,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideMenuIcon: {
    paddingLeft: 14,
    paddingRight: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  analitycsIcon: {
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 16,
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
    fontSize: 30,
  },
});