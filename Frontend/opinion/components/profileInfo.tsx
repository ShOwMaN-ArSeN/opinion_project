import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';

export function ProfileInfo() {
  return(
    <View>
      <View style={styles.profileInfoHeader}>
        <Image source={require('../assets/images/avatar.jpg')} style={styles.userAvatar}/>
        <View style={styles.profileText}>
          <Text style={styles.fullName}>Nikita Romanchik</Text>
          <Text style={styles.userName}>nikitaromanchik</Text>
        </View>
        {/* <Image source={require('../assets/images/avatar.jpg')} style={styles.userAvatar}/> */}
      </View>
      <Text style={styles.biography}>A highly caffeine-dependent</Text>
      <View style={styles.profileLinks}>
        <TouchableOpacity onPress={() => {}} activeOpacity={1}>
          <Text style={styles.profileLinksText}>34 followers</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {}} activeOpacity={1}>
          <Text style={styles.profileLinksText}>t.me/nikit04</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  profileInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileText: {
    width: '77%',
  },
  userAvatar: {
    width: 63,
    height: 63,
    borderRadius: 50,
  },
  fullName: {
    fontSize: 23,
    fontFamily: 'openSansBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  biography: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
    marginTop: 10,
  },
  profileLinksText: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  profileLinks: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginTop: 20,
  },
});