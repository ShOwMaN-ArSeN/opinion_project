import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function NewMessageUser({ navigation, user, user_id }) {
  const currentUserId = user_id;
  
  const newMessage = () => {
    navigation.navigate('privateChat', { 
      recipient: user,
      currentUserId: currentUserId 
    });
  };

  return(
    <View style={styles.user}>
      <TouchableOpacity style={styles.userClick} onPress={() => {navigation.navigate('visitedProfile', { user_id: user?.user_id })}} activeOpacity={1}>
        <Image source={{uri: `${BASE_URL}${user?.avatar_url}`}} style={styles.avatar}/>
        <View>
          <Text style={styles.userNameText}>{user?.user_name}</Text>
          <Text style={styles.nameText}>{user?.name}</Text>
        </View>
      </TouchableOpacity>
       <TouchableOpacity style={styles.buttonNewMessage} onPress={() => newMessage()} activeOpacity={1}>
          <Text style={styles.buttonNewMessagText}>Message</Text>
        </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  user: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  userClick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginHorizontal: 8,
  },
  nameText: {
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  userNameText: {
    fontSize: 14,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  buttonNewMessage: {
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 110,
    height: 36,
    marginRight: 8,
  },
  buttonNewMessagText: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
  },
});
