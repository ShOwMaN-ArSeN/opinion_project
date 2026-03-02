import { useState, useCallback, useRef } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import { AddOpineButton } from '../components/addOpineButton'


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

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomIcon} onPress={() => {navigation.replace('opine')}}>
          <Posts />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {navigation.replace('chats')}} style={styles.bottomIcon}>
          <Chats />
        </TouchableOpacity>
        <AddOpineButton navigation={navigation} />
        <TouchableOpacity style={styles.bottomIcon}>
          <Activity fill={"#000"} stroke={"#ffffff"} />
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

