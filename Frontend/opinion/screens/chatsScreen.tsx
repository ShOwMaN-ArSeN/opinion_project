import { useState, useCallback } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, RefreshControl  } from 'react-native';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import Pencile from '../assets/images/pencile'
import { ChatsBaner } from '../components/chatsBaner'
import { SearchField } from '../components/searchField'
import { Chat } from '../components/chat'
import { AddPostButton } from '../components/addPostButton'

export function ChatsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.messagesText}>Messages</Text>
        <TouchableOpacity style={styles.headerIcon} onPress={() => {}} activeOpacity={1}>
          <Pencile />
        </TouchableOpacity>
      </View>
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        showsVerticalScrollIndicator={false} 
        decelerationRate="normal"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}/>
        }
      >
        <View style={styles.content}>
          <SearchField />
          <Chat navigation={navigation}/>
        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomIcon} onPress={() => {navigation.replace('posts')}}>
          <Posts />
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottomIcon}>
          <Chats fill={"#000"} stroke={"#ffffff"}/>
        </TouchableOpacity>
        <AddPostButton />
        <TouchableOpacity onPress={() => {navigation.replace('activity')}} style={styles.bottomIcon}>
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
  headerIcon: {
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

