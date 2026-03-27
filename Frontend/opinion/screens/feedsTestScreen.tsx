import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import { Opine } from '../components/singleOpine';
import { BASE_URL } from '../shared/tokens';

export function FeedsTestScreen() {
  const flatListRef = useRef(null);

  const [refreshing, setRefreshing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastId, setLastId] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const userId = 2;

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


  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={{ flexGrow: 1 }}
        ref={flatListRef}
        style={styles.feedsFlatList}
        data={posts}
        keyExtractor={(item) => item.post_id.toString()}
        renderItem={({ item }) => (<Opine opine={item}/>)}
        ItemSeparatorComponent={() => (<View style={styles.line}/>)}
        showsVerticalScrollIndicator={false}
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
  bottomcontent: {
    padding: 40,
  },
  sheetBackground: {
    backgroundColor: Colors.white,
  },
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
  content: {
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.liteGray,
  },
  messagesText: {
    fontSize: 33,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  logoRefreshButtom: {
    width: 30,
    height: 30,
  },
  logoIcon: {
    borderRadius: 12,
    paddingHorizontal: 10,
  },
});
