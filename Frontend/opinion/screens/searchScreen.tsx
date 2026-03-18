import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Padding } from '../components/padding';
import { Colors } from '../shared/tokens';
import { SearchField } from '../components/searchField'

export function SearchScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <Text style={styles.messagesText}>Search</Text>
      </View>
      <View style={styles.content}>
        <SearchField /> 
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  flexOne: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  messagesText: {
    fontSize: 33,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  pencilIcon: {
    paddingLeft: 14,
    paddingRight: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
});
