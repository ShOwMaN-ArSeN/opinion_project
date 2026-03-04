import { useState, useCallback, useRef } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../shared/tokens';
import Feeds from '../assets/images/feeds';
import Chats from '../assets/images/chats';
import Likes from '../assets/images/likes';
import Profile from '../assets/images/profile';

export function LikesScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const messages = Array.from({ length: 10 }, (_, i) => ({
    id: i.toString(),
    text: `Likes${i}`,
  }));

  return (
    <View style={styles.container}>
    {/* <SafeAreaProvider>
    <SafeAreaView edges={['top']} style={styles.container}> */}
        <View style={styles.header}>
          <Text style={styles.messagesText}>Likes</Text>
        </View>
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
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
          }
        />
        </View>
    //    </SafeAreaView>
    // </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingTop: 20,
  },
  flexOne: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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

