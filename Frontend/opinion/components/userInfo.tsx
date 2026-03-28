import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function UserInfo({ user }) {
  return(
    <View style={styles.user}>
      <TouchableOpacity style={styles.userClick} onPress={() => {}} activeOpacity={1}>
        <Image source={{uri: `${BASE_URL}${user.avatar_url}`}} style={styles.avatar}/>
        <View>
          <Text style={styles.nameText}>{user.name}</Text>
          <Text style={styles.userNameText}>{user.user_name}</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.buttonUser} onPress={() => {}} activeOpacity={1}>
        <Text style={styles.buttonUserText}>
          Follow
        </Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  user: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  userClick: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 50,
    marginHorizontal: 8,
  },
  nameText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  userNameText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
  buttonUser: {
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 110,
    height: 36,
    marginRight: 8,
  },
  buttonUserText: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.white,
  },
});
