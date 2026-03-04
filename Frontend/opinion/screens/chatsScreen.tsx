import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, RefreshControl  } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../shared/tokens';
import Feeds from '../assets/images/feeds';
import Chats from '../assets/images/chats';
import Likes from '../assets/images/likes';
import Profile from '../assets/images/profile';
import Pencile from '../assets/images/pencile'
import { ChatsBaner } from '../components/chatsBaner'
import { SearchField } from '../components/searchField'
import { Chat } from '../components/chat'

export function ChatsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.messagesText}>Messages</Text>
          <TouchableOpacity style={styles.pencilIcon} onPress={() => {navigation.navigate('newMessage')}} activeOpacity={1}>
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
      </SafeAreaView>
    </SafeAreaProvider>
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
  pencilIcon: {
    paddingLeft: 14,
    paddingRight: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
});

