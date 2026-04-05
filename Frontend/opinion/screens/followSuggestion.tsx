import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { SuggestionsUser } from '../components/suggestionsUser';

const SearchHeader = ({ searchText, setSearchText, inputRef }) => (
  <View style={styles.topRow}>
    <TextInput
      keyboardAppearance="light"
      value={searchText}
      onChangeText={setSearchText}
      style={styles.search}
      placeholder="Search"
      maxLength={20}
      ref={inputRef}
      placeholderTextColor={Colors.gray}
    />
  </View>
);

export function FollowSuggestion({ navigation }) {
  const inputRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    fetchSuggestion();
  }, []);

  const fetchSuggestion = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const usersResponse = await fetch(`${BASE_URL}/users/suggestions`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (usersResponse.ok) { 
        const usersData = await usersResponse.json(); 
        setUsers(usersData); 
      }
    } catch (error) {
      console.error(error);
    }
  };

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
    fetchSuggestion();
  },[])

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
      <Text style={styles.headerText}>Suggestion</Text>
    </View>
      <FlatList
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <SearchHeader 
            searchText={searchText} 
            setSearchText={setSearchText} 
            inputRef={inputRef} 
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
        style={styles.usersFlatList}
        data={users}
        keyExtractor={(item) => item.user_id.toString()}
        renderItem={({ item }) => (<SuggestionsUser user={item}/>)}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
       />
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    padding: 12,
  },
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
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  search: {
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

