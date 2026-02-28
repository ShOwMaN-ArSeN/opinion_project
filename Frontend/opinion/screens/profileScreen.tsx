import { useState, useCallback, useRef } from 'react';
import { StyleSheet, Text, FlatList, RefreshControl, ScrollView, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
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
      <ProfileInfo />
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
        <AddOpineButton />
        <TouchableOpacity onPress={() => {navigation.replace('likes')}} style={styles.bottomIcon}>
          <Activity />
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottomIcon}>
          <Profile fill={"#000"} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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

