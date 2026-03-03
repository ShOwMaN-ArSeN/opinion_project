import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity,  } from 'react-native';
import { Colors } from '../shared/tokens';

export const FollowersScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Followers</Text>
      <View style={styles.content}>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  headerText: {
    marginTop: 20,
    margin: 'auto',
    fontSize: 28,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  content: {
    margin: 'auto',
    justifyContent: 'center',
    marginTop: 10,
    padding: 18,
    width: '75%',
    height: 140,
    backgroundColor: Colors.liteGray,
    borderRadius: 25,
  },
});