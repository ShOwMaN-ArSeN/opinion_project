import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function SuggestionsUser({ user }) {
  return(
    <View style={styles.user}>
      <TouchableOpacity style={styles.userClick} onPress={() => {}} activeOpacity={1}>
        <Image source={{uri: `${BASE_URL}${user?.avatar_url}`}} style={styles.avatar}/>
        <View>
          <Text style={styles.nameText}>{user?.name}</Text>
          <Text style={styles.userNameText}>{user?.user_name}</Text>
        </View>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  user: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  userClick: {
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
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.black,
  },
  userNameText: {
    fontSize: 13,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
  },
});
