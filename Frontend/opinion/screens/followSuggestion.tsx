import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import { SearchField } from '../components/searchField';
import Back from '../assets/images/back';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { SuggestionsUser } from '../components/suggestionsUser';

export function FollowSuggestion({ navigation }) {
  const [users, setUsers] = useState([]);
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

  useEffect(() => {
    fetchSuggestion();
  },[])

  return (
    <View style={styles.container}>
    <Padding />
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
        <Back />
      </TouchableOpacity>
      <Text style={styles.headerText}>Follow suggestion</Text>
    </View>
      <View style={styles.topRow}>
        <SearchField />
      </View>
      <FlatList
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
    paddingTop: 12,
    paddingHorizontal: 12,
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
});

