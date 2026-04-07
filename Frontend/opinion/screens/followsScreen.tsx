import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import { User } from '../components/user';
import { PendingUser } from '../components/pendingUser';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';

export function FollowsScreen({ navigation }) {
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [pending, setPending] = useState([]);
  const [followingCount, setFollowingCount] = useState(null);
  const [followersCount, setFollowersCount] = useState(null);
  const [pendingCount, setPendingCount] = useState(null);

  const fetchFollowers = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followersResponse = await fetch(`${BASE_URL}/users/user_followers`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followersResponse.ok) { 
        const followersData = await followersResponse.json(); 
        setFollowers(followersData?.list);
        setFollowersCount(followersData?.followers_count);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFollowing = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const followingResponse = await fetch(`${BASE_URL}/users/user_following`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (followingResponse.ok) { 
        const followingData = await followingResponse.json(); 
        setFollowing(followingData?.list);
        setFollowingCount(followingData?.following_count);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchPending = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const pendingResponse = await fetch(`${BASE_URL}/users/user_pending`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (pendingResponse.ok) { 
        const peningData = await pendingResponse.json(); 
        setPending(peningData?.list);
        setPendingCount(peningData?.pending_count);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchFollowers();
    fetchFollowing();
    fetchPending();
  }, []);

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Follows</Text>
      </View>
      <Tabs.Container 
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
            getLabelText={(name) => {
              if (name === 'Followers') {
                return `Followers  ${followersCount || 0}`;
              }
              if (name === 'Following') {
                return `Following  ${followingCount || 0}`;
              }
              if (name === 'Pending') {
                return `Pending  ${pendingCount || 0}`;
              }
              return name;
            }}
            labelStyle={{fontSize: 14, letterSpacing: 0.5, fontFamily: 'openSansSemiBold'}}
          />
        )}
      >
        <Tabs.Tab name="Followers">
          <View style={styles.list} />
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
            style={styles.followsFlatList}
            data={followers}
            keyExtractor={(item) => item.follow_id.toString()}
            renderItem={({ item }) => <User user={item.users_follows_follower_idTousers} navigation={navigation}/>}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any followers</Text>
              </View>
            }
          />
        </Tabs.Tab>

        <Tabs.Tab name="Following">
          <View style={styles.list} />
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
            style={styles.followsFlatList}
            data={following}
            keyExtractor={(item) => item.follow_id.toString()}
            renderItem={({ item }) => <User user={item.users_follows_following_idTousers} navigation={navigation}/>}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any following</Text>
              </View>
            }
          />
        </Tabs.Tab>

        <Tabs.Tab name="Pending">
          <View style={styles.list} />
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
            style={styles.followsFlatList}
            data={pending}
            keyExtractor={(item) => item.follow_id.toString()}
            renderItem={({ item }) => <PendingUser user={item.users_follows_follower_idTousers} navigation={navigation}/>}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any pending</Text>
              </View>
            }
          />
        </Tabs.Tab>
      </Tabs.Container> 
    </View>
  );
}

const styles = StyleSheet.create({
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
    followsFlatList: {
    flex: 1,
    paddingHorizontal: 6,
  },
  list: {
    paddingTop: 10,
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
});

