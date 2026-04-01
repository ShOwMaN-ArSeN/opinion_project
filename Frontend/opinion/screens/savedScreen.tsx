import { useState, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, DeviceEventEmitter } from 'react-native';
import { Post } from '../components/post';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import Back from '../assets/images/back'

export function SavedScreen({ navigation }) {
  const [posts, setPosts] = useState([]);

  const fetchSaved = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const savedResponse = await fetch(`${BASE_URL}/users/saved`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (savedResponse.ok) { 
        const savedData = await savedResponse.json(); 
        setPosts(savedData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchSaved();

    const unsaveSubscription = DeviceEventEmitter.addListener('unsave_post', () => {
      fetchSaved();
    });

    return () => {
      unsaveSubscription.remove();
    };
  },[])

  return (
    <View style={styles.container}>
     <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Saved</Text>
      </View>
      <View style={styles.line}/>
        <FlatList
          contentContainerStyle={{ flexGrow: 1 }}
          style={styles.savedFlatList}
          data={posts}
          keyExtractor={(item) => item.saved_id.toString()}
          renderItem={({ item }) => (<Post post={item.posts}/>)}
          ItemSeparatorComponent={() => (<View style={styles.lineSeparator}/>)}
          showsVerticalScrollIndicator={false}
        />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  savedFlatList: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingTop: 4,
    paddingBottom: 9,
  },
  headerIconBack: {
    position: 'absolute',
    left: 2,
    top:-2,
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 21,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  lineSeparator: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});

