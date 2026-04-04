import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { Colors } from '../shared/tokens';
import { User } from './user';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';
import { Dimensions } from 'react-native';
const screenHeight = Dimensions.get('window').height;

export function Follows() {
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followingCount, setFollowingCount] = useState(null);
  const [followersCount, setFollowersCount] = useState(null);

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

  useEffect(() => {
    fetchFollowers();
    fetchFollowing();
  },[])

  return (
    <View style={styles.container}>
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
                return `Followers  ${followersCount}`;
              }
              if (name === 'Following') {
                return `Following  ${followingCount}`;
              }
              return name;
            }}
            labelStyle={{fontSize: 14, letterSpacing: 0.5, fontFamily: 'openSansSemiBold'}}
          />
        )}
      >
        <Tabs.Tab name="Followers">
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.followsFlatList}
            data={followers}
            keyExtractor={(item) => item.follow_id.toString()}
            renderItem={({ item }) => <User user={item.users_follows_follower_idTousers} />}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any followers</Text>
              </View>
            }
          />
        </Tabs.Tab>

        <Tabs.Tab name="Following">
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.followsFlatList}
            data={following}
            keyExtractor={(item) => item.follow_id.toString()}
            renderItem={({ item }) => <User user={item.users_follows_following_idTousers} />}
            ItemSeparatorComponent={() => (<View style={styles.line}/>)}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>You haven't any following</Text>
              </View>
            }
          />
        </Tabs.Tab>
      </Tabs.Container> 
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    minHeight: screenHeight,
  },
  followsFlatList: {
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
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});
