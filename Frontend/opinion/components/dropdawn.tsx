import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Colors } from '../shared/tokens';
import Align from '../assets/images/align';
import Heart from '../assets/images/heart';
import Bookmark from '../assets/images/bookmark';

export function Dropdown({ navigation }) {
  const [visible, setVisible] = useState(false);

  const liked = () => {
    navigation.navigate('liked')
    setVisible(false)
  }

  const saved = () => {
    navigation.navigate('saved')
    setVisible(false)
  }

  const following = () => {
    navigation.navigate('following')
    setVisible(false)
  }

  return (
    <View>
      <TouchableOpacity style={styles.menuIcon} onPress={() => setVisible(true)} activeOpacity={1}>
        <Align />
      </TouchableOpacity>
      <Modal
        transparent={true}
        visible={visible}
        animationType="none"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.absoluteFill} onPress={() => setVisible(false)}>
          <View style={styles.menuContent}>
            <View style={styles.menuContentTopButton}>
              <TouchableOpacity style={styles.menuContentTopButtonItem} onPress={() => liked()} activeOpacity={1}>
                <Heart width={29} height={29}/>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuContentTopButtonItem} onPress={() => saved()} activeOpacity={1}>
                <Bookmark />
              </TouchableOpacity>
            </View>
            <View style={styles.menuContentTextButton}>
              <TouchableOpacity onPress={() => {setVisible(false)}} activeOpacity={1}>
                <Text style={styles.menuText}>For you</Text>
              </TouchableOpacity>
              <View style={styles.line}/>
              <TouchableOpacity onPress={() => following()} activeOpacity={1}>
                <Text style={styles.menuText}>Following</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  absoluteFill: {
    flex: 1,
  },
  menuIcon: {
    paddingRight: 14,
    borderRadius: 12,
  },
  menuContent: {
    position: 'absolute',
    top: 77,
    left: 6,
    backgroundColor: Colors.white,
    borderRadius: 16,
    width: 200,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    padding: 10,
  },
  menuContentTopButton: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContentTopButtonItem: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    backgroundColor: Colors.liteWhite,
    borderWidth: 1,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContentTextButton: {
    gap: 10,
    borderRadius: 12,
    borderColor: Colors.liteGray,
    backgroundColor: Colors.liteWhite,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  line: {
    borderColor: Colors.liteGray,
    borderTopWidth: 1,
    marginVertical: 4,
  },
  menuText: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
  },
});
