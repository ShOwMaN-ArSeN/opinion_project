import { View, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';
import Chek from '../assets/images/chek';
import { BASE_URL } from '../shared/tokens';

export function UserSend({ user, isSelected  }) {
  return(
    <View style={styles.user}>
      <View style={styles.avatarContainer}>
        <Image 
          source={{ uri: `${BASE_URL}${user?.avatar_url}` }} 
          style={styles.avatar} 
        />
        {isSelected && (
          <View style={styles.checkBadge}>
            <Chek />
          </View>
        )}
      </View>
      <View>
        <Text style={styles.userNameText}>{user?.user_name}</Text>
        <Text style={styles.nameText}>{user?.name}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  avatarContainer: {
    position: 'relative',
    marginRight: 8,
  },
  checkBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    backgroundColor: Colors.black, 
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  user: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginLeft: 12,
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
});
