import { useState, useCallback, useRef, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import Search from '../assets/images/search';
// import Align from '../assets/images/align';
import { Dropdown } from '../components/dropdawn'
import Logo from '../assets/images/logo';
import { Padding } from '../components/padding';
import { Opine } from '../components/singleOpine';
import { BASE_URL } from '../shared/tokens';

export function FeedsScreen({ navigation }) {
  const flatListRef = useRef(null);

  const [refreshing, setRefreshing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastId, setLastId] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const userId = 1;

  useEffect(() => {fetchPosts()}, []);

  const fetchPosts = async(cursorID: number | null = null, isRefresh = false) => {
    if (loading) 
      return;
    else
      setLoading(true);

    const url = `${BASE_URL}/opinion/feeds?userId=${userId}${cursorID ? `&cursor=${cursorID}` : ''}`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.length > 0) {
      setPosts(prev => isRefresh ? data : [...prev, ...data]);
      setLastId(data[data.length - 1].post_id);
    } else {
      setHasMore(false);
    }
    setLoading(false);
  };

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    setHasMore(true);
    fetchPosts(null, true);
  }, []);

  const loadMore = useCallback(() => {
    if (hasMore && !loading && lastId) {
      fetchPosts(lastId);
    }
  }, [hasMore, loading, lastId]);

  const header = () => {
    return(
    <View style={styles.header}>
      <Dropdown />
      <Logo />
      <TouchableOpacity style={styles.searchIcon} onPress={() => {navigation.navigate('search')}} activeOpacity={1}>
        <Search />
      </TouchableOpacity>
    </View>
    );
  };

  return (
    <View style={styles.container}>
      <Padding />

      <FlatList
        contentContainerStyle={{ flexGrow: 1 }}
        ref={flatListRef}
        style={styles.feedsFlatList}
        data={posts}
        keyExtractor={(item) => item.post_id.toString()}
        renderItem={({ item }) => (<Opine opine={item}/>)}
        ItemSeparatorComponent={() => (<View style={styles.line}/>)}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
        onEndReachedThreshold={0.5}
        onEndReached={loadMore}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  feedsFlatList: {
    flex: 1,
  },
  line: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    height: 30,
    backgroundColor: Colors.white,
  },
  menuIcon: {
    paddingRight: 14,
    borderRadius: 12,
  },
  searchIcon: {
    paddingLeft: 14,
    borderRadius: 12,
  },
});
