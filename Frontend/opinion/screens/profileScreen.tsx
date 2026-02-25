import { useState } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Plus from '../assets/images/plus';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';
import { AddPostButton } from '../components/addPostButton'

export function ProfileScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        showsVerticalScrollIndicator={false} 
        decelerationRate="normal"
      >
        <View style={styles.content}>

          {Array(70).fill(0).map((_, i) => (
            <Text key={i} style={styles.text}>Profile{i}</Text>
          ))}

        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomIcon}>
          <Posts onPress={() => {navigation.replace('posts')}} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {navigation.replace('chats')}} style={styles.bottomIcon}>
          <Chats />
        </TouchableOpacity> 
        <AddPostButton />
        <TouchableOpacity onPress={() => {navigation.replace('activity')}} style={styles.bottomIcon}>
          <Activity />
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottomIcon}>
          <Profile fill={"#000"} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    paddingHorizontal: 12,
    backgroundColor: Colors.white,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
    paddingTop: 5,
    paddingBottom: 28,
  },
  bottomIcon: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  text: {
    fontSize: 40,
  },
});

