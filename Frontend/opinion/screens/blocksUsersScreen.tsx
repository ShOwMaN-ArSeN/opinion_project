import { useState, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { VisitedUser } from '../components/visitedUser';
import { useTranslation } from 'react-i18next';

export function BlockUsersScreen({ navigation }) {
  const [blocks, setBlocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  const fetchBlocks = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const blocksResponse = await fetch(`${BASE_URL}/users/blocks`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (blocksResponse.ok) { 
        const blocksData = await blocksResponse.json(); 
        setBlocks(blocksData); 
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  useEffect(() => {
    fetchBlocks();
  }, [])

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>{t('blocks')}</Text>
      </View>
      <View style={styles.line}/>
      <View style={styles.list}/>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
          style={styles.likedFlatList}
          data={blocks}
          keyExtractor={(item) => item.user_id.toString()}
          renderItem={({ item }) => <VisitedUser user={item} navigation={navigation}/>}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>{t('no_block_yet')}</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingTop: 10,
  },
  empty: {
    flex: 1, 
    alignItems: 'center', 
    marginTop: 50,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  likedFlatList: {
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
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});
