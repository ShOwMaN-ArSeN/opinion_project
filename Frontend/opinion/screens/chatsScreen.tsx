import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, RefreshControl, Modal, Button } from 'react-native';
import { Colors } from '../shared/tokens';
import Pencile from '../assets/images/pencile'
import { SearchField } from '../components/searchField'
import { Chat } from '../components/chat'
import { Padding } from '../components/padding';

export function ChatsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [modal, setModal] = useState(false);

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
        <TouchableOpacity style={styles.pencilIcon} onPress={() => {navigation.navigate('search')}} activeOpacity={1}>
          <Pencile />
        </TouchableOpacity>
        <Button title='Open' onPress={() => {setModal(true)}} />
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

      <Modal visible={modal} onRequestClose={() => {setModal(true)}} animationType='slide' presentationStyle='pageSheet'>
        <View style={styles.one}>
          <Button title='Close' onPress={() => {setModal(false)}} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  one: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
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

