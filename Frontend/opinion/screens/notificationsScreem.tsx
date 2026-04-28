import { useState, useCallback, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, RefreshControl, Image, ActivityIndicator } from 'react-native';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';
import { NotificationsBaner } from '../components/notificationsBaner';

const NotificationItem = ({ item, navigation }) => {
  const sender = item.users_notifications_sender_user_idTousers;
  const getNotificationText = (type) => {
    switch (type) {
      case 'Like':
        return ' liked your post.';
      case 'Repost':
        return ' reposted your post.';
      case 'Shared':
        return ' shared your post.';
      case 'Reply':
        return ' replied to your post.';
      case 'Follow':
        return ' followed you.';
      case 'FollowRequest':
        return " want's to follow you.";
    }
  };
  return (
    <View>
      <View style={styles.notification}>
        <Image source={{ uri: `${BASE_URL}${sender.avatar_url}` }} style={styles.avatar}/>
        <View style={styles.content}>
          <View style={styles.textRow}>
            <TouchableOpacity activeOpacity={1} onPress={() => {navigation.navigate('visitedProfile', { user_id: sender.user_id })}}>
              <Text style={styles.message}>{sender.user_name}</Text>
            </TouchableOpacity>
            <Text style={styles.message}>{getNotificationText(item.type)}</Text>
          </View>
          <Text style={styles.timeText}>
            {new Date(item.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: '2-digit'})}
          </Text>
        </View>
        {!item.is_read && <View style={styles.unreadDot} />}
      </View>
      <View style={styles.line}/>
    </View>
  );
};

export function NotificationsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true); 

  const fetchNotifications = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const notificationsResponse = await fetch(`${BASE_URL}/notification/user_notifications`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (notificationsResponse.ok) { 
        const notificationsData = await notificationsResponse.json(); 
        setNotifications(notificationsData);
        await fetch(`${BASE_URL}/notification/read_general_notifications`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    fetchNotifications();
  }, []);

  useEffect(() => {
    fetchNotifications();
  },[])

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <Text style={styles.messagesText}>Notifications</Text>
      </View>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
      <FlatList
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        style={styles.notificationsFlatList}
        data={notifications}
        keyExtractor={(item) => item.notification_id.toString()}
        renderItem={({ item }) => (<NotificationItem item={item} navigation={navigation}/>)}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <NotificationsBaner navigation={navigation}/>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
        }
      />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    marginLeft: 65,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notification: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  textRow: {
    flexDirection: 'row',
  },
  timeText: {
    fontSize: 12,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  message: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.black,
  },
  notificationsFlatList: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  messagesText: {
    fontSize: 27,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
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
