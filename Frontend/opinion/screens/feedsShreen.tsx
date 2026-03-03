import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity,  } from 'react-native';
import { Colors } from '../shared/tokens';

export const FeedsScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Feeds</Text>
      <View style={styles.content}>
        <TouchableOpacity style={styles.pressTextContainer} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Text style={styles.pressText}>For you</Text>
        </TouchableOpacity>
        <View style={styles.line}/>
        <TouchableOpacity style={styles.pressTextContainer} onPress={() => {navigation.navigate('followingOpine');}} activeOpacity={1}>
          <Text style={styles.pressText}>Followings</Text>
        </TouchableOpacity>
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
  line: {
    marginVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray,
  },
  pressTextContainer: {
    borderRadius: 25,
    paddingHorizontal: 6,
    paddingVertical: 15,
  },
  pressText: {
    fontSize: 17,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  }
});