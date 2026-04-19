import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function SuggestionsUser({ navigation, user }) {
  return(
    <View style={styles.user}>
      <TouchableOpacity style={styles.userClick} onPress={() => {navigation.navigate('visitedProfile', { user_id: user?.user_id })}} activeOpacity={1}>
        <Image source={{uri: `${BASE_URL}${user?.avatar_url}`}} style={styles.avatar}/>
        <View>
          <Text style={styles.userNameText}>{user?.user_name}</Text>
          <Text style={styles.nameText}>{user?.name}</Text>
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
    marginLeft: 12,
    marginRight: 8,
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
