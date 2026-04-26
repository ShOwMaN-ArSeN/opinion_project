import { useState, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, FlatList, RefreshControl } from 'react-native';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';
import { NotificationsBaner } from '../components/notificationsBaner';

export function NotificationsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const notificationsResponse = await fetch(`${BASE_URL}/notification/user_notifications`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (notificationsResponse.ok) { 
        const notificationsData = await notificationsResponse.json(); 
        setNotifications(notificationsData);
        await fetch(`${BASE_URL}/notification/read_all`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
    fetchNotifications();
  }, []);

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <Text style={styles.messagesText}>Notifications</Text>
      </View>
      <FlatList
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        style={styles.notificationsFlatList}
        data={notifications}
        keyExtractor={(item) => item.notification_id.toString()}
        renderItem={({ item }) => (<Text>qwerty</Text>)}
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
    </View>
  );
}

const styles = StyleSheet.create({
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
