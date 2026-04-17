import { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { NewMessageUser } from '../components/newMessageUser';

export function NewMessageScreen({ navigation, route }) {
  const { currentUserId } = route.params;
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState('');

  const fetchSearch = async (text) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const searchResponse = await fetch(`${BASE_URL}/users/users_search_new_message?search=${text}`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        setUsers(searchData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!searchText) return; 
    const delay = setTimeout(() => {
      fetchSearch(searchText);
    }, 300); 

    return () => clearTimeout(delay);
  }, [searchText]);
  return (
    <View style={styles.container}>
    <Padding />
     <View style={styles.header}>
      <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
        <Back />
      </TouchableOpacity>
      <Text style={styles.headerText}>New message</Text>
    </View>
    <View style={styles.topRow}>
      <Text style={styles.topRowText}>To:</Text>
      <TextInput
        autoFocus={true}
        keyboardAppearance="light"
        value={searchText}
        onChangeText={setSearchText}
        style={styles.search}
        placeholder="Search"
        maxLength={30}
        placeholderTextColor={Colors.gray}
      />
    </View>
    <FlatList
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
      style={styles.usersFlatList}
      data={users}
      keyExtractor={(item) => item.user_id.toString()}
      renderItem={({ item }) => (<NewMessageUser navigation={navigation} user={item} user_id={currentUserId}/>)}
      showsVerticalScrollIndicator={false}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 5,
  },
  topRowText: {
    width: '7%',
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  usersFlatList: {
    flex: 1,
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
    fontSize: 27,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    marginLeft: 32,
  },
  search: {
    width: '93%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
  },
});
