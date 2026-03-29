import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, RefreshControl, Image, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import SideMenu from '../assets/images/sideMenu';
import Search from '../assets/images/search';
import { ProfileButton } from '../components/profileButton';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import { BASE_URL } from '../shared/tokens';
import { UserPost } from '../components/userPost';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { useFocusEffect } from '@react-navigation/native';
import { Follows } from '../components/follows'

export function UserProfileScreen({ navigation }) {
  const snapPointsFeeds = useMemo(() => ['40%', '94%'], []);
  const bottomSheetFeedsRef = useRef<BottomSheetModal>(null);
  // const [refreshingPosts, setRefreshingPosts] = useState(false);
  // const [refreshingReplies, setRefreshingReplies] = useState(false);
  // const [refreshingReposts, setRefreshingReposts] = useState(false);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [replies, setReplies] = useState([]);
  const [reposts, setReposts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const renderBackdrop = useCallback((props) => (
    <BottomSheetBackdrop 
      {...props}        
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5} 
      pressBehavior="close" 
    />
  ), []);

  // const refreshPosts = useCallback(() => {
  //   setRefreshingPosts(true);
  //   setTimeout(() => {
  //     fetchPosts();
  //     setRefreshingPosts(false);
  //   }, 1000);
  // }, []);

  // const refreshReplies = useCallback(() => {
  //   setRefreshingReplies(true);
  //   setTimeout(() => {
  //     setRefreshingReplies(false);
  //   }, 1000);
  // }, []);

  // const refreshReposts = useCallback(() => {
  //   setRefreshingReposts(true);
  //   setTimeout(() => {
  //     setRefreshingReposts(false);
  //   }, 1000);
  // }, []);

  const fetchUserProfile = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userProfileResponse = await fetch(`${BASE_URL}/users/profile`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userProfileResponse.ok) { 
        const userProfileData = await userProfileResponse.json(); 
        setProfile(userProfileData); 
      }
    } catch (error) {
      console.error( error);
    } finally {
      setIsLoading(false); 
    }
  };

  const fetchPosts = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userPostsResponse = await fetch(`${BASE_URL}/users/user_posts`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userPostsResponse.ok) { 
        const userPostsData = await userPostsResponse.json(); 
        setPosts(userPostsData); 
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  const fetchReposts = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const userRepostsResponse = await fetch(`${BASE_URL}/users/user_reposts`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (userRepostsResponse.ok) { 
        const userRepostsData = await userRepostsResponse.json(); 
        setReposts(userRepostsData); 
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  }; 

  useFocusEffect(
    useCallback(() => {
      fetchUserProfile();
      fetchPosts();
      fetchReposts();
    }, [])
  );

  if (isLoading) {
    return null;
  };

  const header = () => { 
    return(
      <View>
        <View style={styles.header}>
          <TouchableOpacity style={styles.analitycsIcon} onPress={() => {navigation.navigate('userSearch')}} activeOpacity={1}>
            <Search />
          </TouchableOpacity>
          <TouchableOpacity style={styles.sideMenuIcon} onPress={() => {navigation.navigate('settings', {privacy: profile.is_private})}} activeOpacity={1}>
            <SideMenu />
          </TouchableOpacity>
        </View>
        <View style={styles.profileInfoHeader}>
          <Image source={{uri: `${BASE_URL}${profile.avatar_url}`}} style={styles.userAvatar}/>
          <View style={styles.profileText}>
            <Text style={styles.fullName}>{profile.name}</Text>
            <Text style={styles.userName}>{profile.user_name}</Text>
          </View>
        </View>
        {profile.biography && (
          <Text style={styles.biography}>{profile.biography}</Text>
        )}
        <View style={styles.profileLinks}>
          <TouchableOpacity onPress={() => {bottomSheetFeedsRef.current.present();}} activeOpacity={1}>
            <Text style={styles.profileLinksText}>{profile.followers_count} followers</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {}} activeOpacity={1}>
            <Text style={styles.profileLinksText}>{profile.link ? profile.link.replace(/^https?:\/\//, '') : ''}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.profileButton}>
          <ProfileButton title={'Edit profile'} onPress={() => navigation.navigate('editProfile')}/>
          <ProfileButton title={'Share profile'} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Padding />
      <Tabs.Container 
        renderHeader={header} 
        headerContainerStyle={{shadowColor: 'transparent'}}
        renderTabBar={(props) => (
          <MaterialTabBar 
            {...props}
            TabItemComponent={(itemProps) => (
              <MaterialTabItem {...itemProps} pressColor="transparent" pressOpacity={1} />
            )}
            indicatorStyle={{backgroundColor: Colors.black}} 
            activeColor={Colors.black} 
            inactiveColor={Colors.gray}
            getLabelText={(name) => name}
            labelStyle={{fontSize: 14, letterSpacing: 0.5, fontFamily: 'openSansSemiBold'}}
          />
        )}
      >
        <Tabs.Tab name="Posts">
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.profileFlatList}
            data={posts}
            keyExtractor={(item) => item.post_id.toString()}
            renderItem={({ item }) => <UserPost post={item} />}
            ItemSeparatorComponent={() => (<View style={styles.line}/>)}
            showsVerticalScrollIndicator={false}
            // refreshControl={
            //   <RefreshControl refreshing={refreshingPosts} onRefresh={refreshPosts}/>
            // }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any posts yet</Text>
              </View>
            }
          />
        </Tabs.Tab>

        <Tabs.Tab name="Replies"> 
          <Tabs.FlatList 
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.profileFlatList}
            data={replies}
            keyExtractor={(item) => item.post_id.toString()}
            renderItem={({ item }) => <UserPost post={item} />}
            ItemSeparatorComponent={() => (<View style={styles.line}/>)}
            showsVerticalScrollIndicator={false}
            // refreshControl={
            //   <RefreshControl refreshing={refreshingReplies} onRefresh={refreshReplies}/>
            // }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any replies yet</Text>
              </View>
            }
          /> 
        </Tabs.Tab > 

        <Tabs.Tab name="Reposts"> 
          <Tabs.FlatList 
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.profileFlatList}
            data={reposts}
            keyExtractor={(item) => item.repost_id.toString()}
            renderItem={({ item }) => <UserPost post={item.posts} />}
            ItemSeparatorComponent={() => (<View style={styles.line}/>)}
            showsVerticalScrollIndicator={false}
            // refreshControl={
            //   <RefreshControl refreshing={refreshingReposts} onRefresh={refreshReposts}/>
            // }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any reposts yet</Text>
              </View>
            }
          /> 
        </Tabs.Tab> 
      </Tabs.Container > 

      <BottomSheetModal
        ref={bottomSheetFeedsRef}
        snapPoints={snapPointsFeeds}
        enableDynamicSizing={false}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetView style={styles.bottomContent}>
          <Follows />
        </BottomSheetView>
      </BottomSheetModal>

    </View>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: Colors.white,
  },
  bottomContent: {
    paddingTop: 5,
    flex: 1,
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
  profileInfoHeader: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileText: {
    marginLeft: 12,
    width: '80%',
  },
  userAvatar: {
    width: 70,
    height: 70,
    borderRadius: 50,
  },
  fullName: {
    fontSize: 23,
    fontFamily: 'openSansBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  biography: {
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
    marginTop: 10,
  },
  profileLinksText: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  profileLinks: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    backgroundColor: Colors.white,
  },
  profileFlatList: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideMenuIcon: {
    paddingRight: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  analitycsIcon: {
    paddingLeft: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  profileButton: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  line: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});