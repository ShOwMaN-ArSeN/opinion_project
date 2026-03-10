import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View, TouchableOpacity, RefreshControl } from 'react-native';
import { Colors } from '../shared/tokens';
import Search from '../assets/images/search';
import Align from '../assets/images/align';
import Logo from '../assets/images/logo';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { Padding } from '../components/padding';
import { Opine } from '../components/singleOpine';
import { BASE_URL } from '../shared/tokens';


export function FeedsScreen({ navigation }) {
  const flatListRef = useRef(null);
  const snapPointsFeeds = useMemo(() => ['30%'], []);
  const bottomSheetFeedsRef = useRef<BottomSheetModal>(null);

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

  const renderBackdrop = useCallback((props) => (
		<BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.3} 
      pressBehavior="close" 
    />
  ), []);

  const headerComponent = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.menuIcon} onPress={() => {bottomSheetFeedsRef.current.present()}} activeOpacity={1}>
        <Align />
      </TouchableOpacity>
      <Logo />
      <TouchableOpacity style={styles.searchIcon} onPress={() => {navigation.navigate('search')}} activeOpacity={1}>
        <Search />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Padding />

      <FlatList
        contentContainerStyle={{ flexGrow: 1 }}
        ref={flatListRef}
        style={styles.flexOne}
        data={posts}
        keyExtractor={(item) => item.post_id.toString()}
        renderItem={({ item }) => (<Opine opine={item}/>)}
        ItemSeparatorComponent={() => (<View style={styles.line}/>)}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={headerComponent}
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
        onEndReachedThreshold={0.5}
        onEndReached={loadMore}
      />
      
      <BottomSheetModal
        ref={bottomSheetFeedsRef}
        snapPoints={snapPointsFeeds}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomcontent}>
          <Text>Feeds</Text>
        </BottomSheetView>
      </BottomSheetModal>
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
  flexOne: {
    flex: 1,
  },
  line: {
    marginTop: 13,
    marginBottom: 13,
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
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: Colors.white,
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
  menuIcon: {
    paddingRight: 14,
    borderRadius: 12,
    paddingVertical: 4,
  },
  searchIcon: {
    paddingLeft: 14,
    borderRadius: 12,
    paddingVertical: 4,
  },
});
