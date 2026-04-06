import { View, Text, StyleSheet } from 'react-native';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { Colors } from '../shared/tokens';
import { User } from './user';
import { Dimensions } from 'react-native';
const screenHeight = Dimensions.get('window').height;

export function Follows({ followers = [] as any[],  following = [] as any[], followingCount, followersCount}) {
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
                return `Followers  ${followersCount || 0}`;
              }
              if (name === 'Following') {
                return `Following  ${followingCount || 0}`;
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
          <View style={styles.list} />
          <Tabs.FlatList
            contentContainerStyle={{ flexGrow: 1 }}
            style={styles.followsFlatList}
            data={following}
            keyExtractor={(item) => item.follow_id.toString()}
            renderItem={({ item }) => <User user={item.users_follows_following_idTousers} />}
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
    marginBottom: 30,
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
});
