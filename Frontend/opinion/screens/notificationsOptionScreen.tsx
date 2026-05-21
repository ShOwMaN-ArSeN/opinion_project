import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Switch, ScrollView, Alert, Linking } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';

export function NotificationsOptionsScreen({ navigation }) {
  const [isPushOn, setIsPushOn] = useState(null);
  const [like, setLike] = useState(null);
  const [repost, setRepost] = useState(null);
  const [share, setShare] = useState(null);
  const [replies, setReplies] = useState(null);
  const [message, setMessage] = useState(null);
  const [newFollower, setNewFollower] = useState(null);
  const [newFollowRequest, setNewFollowRequest] = useState(null);
  const [isChanged, setIsChanged] = useState(false);
  const { t } = useTranslation();

  async function permissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      return null;
    }
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    return token;
  }

  const chekSettings = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Notifications are turned off', 'Allow notifications in your phone settings', [
          { text: "Cancel", style: "cancel" },
          { text: "Settings", onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }
  };

  const saveSettings = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      await fetch(`${BASE_URL}/notification/update_notification_options`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          like,
          repost,
          share,
          replies,
          message,
          newFollower,
          newFollowRequest,
        }),
      });
    } catch (error) {
      console.error(error);
    }
  };

  const fetchNotificationSettings = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const notificationSettingsResponse = await fetch(`${BASE_URL}/notification/notification_settings`, {
        headers: { 'Authorization': `Bearer ${accessToken}`}
      });
      if (notificationSettingsResponse.ok) { 
        const notificationSettingsData = await notificationSettingsResponse.json(); 
        const settings = notificationSettingsData[0];
        if (settings) {
          setIsPushOn(settings.push_enabled);
          setLike(settings.likes ? 'On' : 'Off');
          setRepost(settings.repost ? 'On' : 'Off');
          setShare(settings.share ? 'On' : 'Off');
          setReplies(settings.replies ? 'On' : 'Off');
          setMessage(settings.message ? 'On' : 'Off');
          setNewFollower(settings.new_follower ? 'On' : 'Off');
          setNewFollowRequest(settings.new_follow_request ? 'On' : 'Off');
        } 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const pushNotification = async () => {
    const newPushState = !isPushOn;
    const accessToken = await SecureStore.getItemAsync('access_token');
    let pushToken = await SecureStore.getItemAsync('push_token');
    if (!pushToken) {
      pushToken = await permissions();
      if (!pushToken) return;
      await SecureStore.setItemAsync('push_token', pushToken);
    }
    setIsPushOn(newPushState);
    try {
      await fetch(`${BASE_URL}/notification/push_notification`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          push_enabled: newPushState,
          push_token: pushToken
        })
      });
    } catch (error) {
      console.error(error);
    }
  };

  const RadioOption = ({ isSelected, onSelect }) => (
    <TouchableOpacity 
      onPress={() => {
        onSelect();
        setIsChanged(true);
      }}  
      activeOpacity={1}
    >
      <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
        {isSelected && <View style={styles.radioInnerPoint} />}
      </View>
    </TouchableOpacity>
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      if (isChanged) {
        saveSettings();
      }
    });
    return unsubscribe;
  }, [navigation, isChanged, like, repost, share, replies, message, newFollower, newFollowRequest]);

  useEffect(() => {
    chekSettings();
    fetchNotificationSettings();
  },[])

  return (
    <View style={styles.container}>
     <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>{t('notificationsng')}</Text>
      </View>
      <View style={styles.line}/>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.optionTopText}>{t('push')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>{isPushOn ? 'On' : 'Off'}</Text>
          <Switch
            trackColor={{ false: Colors.white, true: Colors.black }}
            thumbColor={Colors.white}
            onValueChange={pushNotification}
            value={isPushOn}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('like')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={like === 'On'} 
            onSelect={() => setLike('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={like === 'Off'} 
            onSelect={() => setLike('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('share')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={share === 'On'} 
            onSelect={() => setShare('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={share === 'Off'} 
            onSelect={() => setShare('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('repost')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={repost === 'On'} 
            onSelect={() => setRepost('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={repost === 'Off'} 
            onSelect={() => setRepost('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('replies')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={replies === 'On'} 
            onSelect={() => setReplies('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={replies === 'Off'} 
            onSelect={() => setReplies('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('message')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={message === 'On'} 
            onSelect={() => setMessage('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={message === 'Off'} 
            onSelect={() => setMessage('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('newFollower')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={newFollower === 'On'} 
            onSelect={() => setNewFollower('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={newFollower === 'Off'} 
            onSelect={() => setNewFollower('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>{t('newFollowRequest')}</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={newFollowRequest === 'On'} 
            onSelect={() => setNewFollowRequest('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={newFollowRequest === 'Off'} 
            onSelect={() => setNewFollowRequest('Off')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  radioCircle: {
    height: 23,
    width: 23,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: Colors.black,
  },
  radioInnerPoint: {
    height: 13,
    width: 13,
    borderRadius: 20,
    backgroundColor: Colors.black,
  },
  optionTopText: {
    fontSize: 14,
    letterSpacing: 0.5,
    marginLeft: 12,
    fontFamily: 'openSansBold',
    marginTop: 12,
  },
  optionText: {
    fontSize: 14,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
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
  lineSeparator: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});
