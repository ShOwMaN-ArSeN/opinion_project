import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, RefreshControl, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import { Post } from '../components/post';
import Back from '../assets/images/back'
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { User } from '../components/user';

export function SearchScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState([]);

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

  const header = () => {
    return(
    <View style={styles.suggested}>
      <Text style={styles.suggestedText}>Follow suggestions</Text>
    </View>
    );
  };

  useEffect(() => {
    fetchSuggestion();
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    fetchSuggestion();
  }, []);

  return (
    <View style={styles.container}>
    <Padding />
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
        <Back />
      </TouchableOpacity>
      <Text style={styles.headerText}>Search</Text>
    </View>
    <View style={styles.topRow}>
      <TouchableOpacity style={styles.search} onPress={() => {navigation.navigate('searchPosts')}} activeOpacity={1}>
        <Text style={styles.searchText}>Search post</Text>
      </TouchableOpacity>
    </View>
    <FlatList
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
      style={styles.usersFlatList}
      data={users}
      keyExtractor={(item) => item.user_id.toString()}
      renderItem={({ item }) => (<User user={item} navigation={navigation}/>)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={header}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
      }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  suggested: {
    marginLeft: 12,
    marginVertical: 10,
  },
  suggestedText: {
    fontSize: 15,
    color: Colors.gray,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  topRow: {
    paddingHorizontal: 12,
    paddingTop: 12,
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
  searchText: {
    color: Colors.gray,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
  },
});

