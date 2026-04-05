import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, RefreshControl, Modal, Button } from 'react-native';
import { Colors } from '../shared/tokens';
import Pencile from '../assets/images/pencile';
import { Chat } from '../components/chat';
import { Padding } from '../components/padding';

export function ChatsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <View style={styles.container}>
      <Padding />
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
          <Chat navigation={navigation}/>
        </View>
      </ScrollView>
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
    fontSize: 27,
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

