import { useState } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, Pressable } from 'react-native';
import { Colors } from '../shared/tokens';
import Posts from '../assets/images/posts';
import Chats from '../assets/images/chats';
import Plus from '../assets/images/plus';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';

export function ChatsScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.messagesText}>Messages</Text>

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false} 
        decelerationRate="normal"
      >
        <View style={styles.content}>

          {Array(70).fill(0).map((_, i) => (
            <Text key={i} style={styles.text}>Chats{i}</Text>
          ))}

        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottoIcon}>
          <Posts onPress={() => {navigation.replace('posts')}} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottoIcon}>
          <Chats fill={"#000"} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {}} style={styles.plusBackground}>
          <Plus />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {navigation.replace('activity')}} style={styles.bottoIcon}>
          <Activity />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {navigation.replace('profile')}} style={styles.bottoIcon}>
          <Profile />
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
    paddingHorizontal: 10,
    backgroundColor: Colors.white,
  },
  header: {

  },
  messagesText: {
    fontSize: 35,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    textAlign: 'center',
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
  plusBackground: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: Colors.liteGray,
  },
  bottoIcon: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  text: {
    fontSize: 40,
  },
});

