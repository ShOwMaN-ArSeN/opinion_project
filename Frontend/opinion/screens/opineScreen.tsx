import { useState, useCallback, useRef, useMemo } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Plus from '../assets/images/plus';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import Search from '../assets/images/search';
import Align from '../assets/images/align';
import Logo from '../assets/images/logo';
import { AddOpineButton } from '../components/addOpineButton'

export function OpineScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef(null);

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

  const headerComponent = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.menuIcon} onPress={() => {}} activeOpacity={1}>
        <Align />
      </TouchableOpacity>
      {/* <TouchableOpacity style={styles.logoIcon} onPress={refresh} activeOpacity={1}>
        <Logo />
        <Image source={require('../assets/images/logo.png')} style={styles.logoRefreshButtom} />
      </TouchableOpacity> */}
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
    </View>
  );
}

const styles = StyleSheet.create({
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
    borderRadius: 12,
  },
  searchIcon: {
    paddingLeft: 14,
    paddingRight: 3,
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
