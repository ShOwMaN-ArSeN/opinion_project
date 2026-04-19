import { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { SuggestionsUser } from '../components/suggestionsUser';

export function SearchUserScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState('');

  const fetchSearch = async (text) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const searchResponse = await fetch(`${BASE_URL}/users/users_search?search=${text}`, {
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
      <TextInput
        autoFocus={true}
        keyboardAppearance="light"
        value={searchText}
        onChangeText={setSearchText}
        style={styles.search}
        placeholder="Search profiles"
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
        renderItem={({ item }) => (<SuggestionsUser navigation={navigation} user={item}/>)}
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
  usersFlatList: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingRight: 12,
    marginBottom: 10,
  },
  headerIconBack: {
    top:-2,
    paddingRight: 3,
    paddingLeft: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.liteGray,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
  },
});

