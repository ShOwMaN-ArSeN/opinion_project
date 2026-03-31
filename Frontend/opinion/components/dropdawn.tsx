
import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable, Animated, Easing } from 'react-native';
import { Colors } from '../shared/tokens';
import Align from '../assets/images/align';
import Heart from '../assets/images/heart';
import Bookmark from '../assets/images/bookmark';

export function Dropdown({ navigation }) {
  const [visible, setVisible] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible]);

  const scale = animatedValue.interpolate({inputRange: [0, 1], outputRange: [0.8, 1], });

  const liked = () => {
    closeMenu(() => navigation.navigate('liked'));
  };

  const saved = () => {
    closeMenu(() => navigation.navigate('saved'));
  };

  const following = () => {
    closeMenu(() => navigation.navigate('following'));
  };

  const closeMenu = (callback?: () => void) => {
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      if (callback) callback();
    });
  };

  return (
    <View>
      <TouchableOpacity style={styles.menuIcon} onPress={() => setVisible(true)} activeOpacity={1}>
        <Align />
      </TouchableOpacity>
      
      <Modal
        transparent={true}
        visible={visible}
        animationType="none"
        onRequestClose={() => closeMenu()}
      >
        <Pressable style={styles.absoluteFill} onPress={() => closeMenu()}>
          <Animated.View style={[styles.menuContent, {opacity: animatedValue, transform: [{ scale: scale }]}]}>
            <View style={styles.menuContentTopButton}>
              <TouchableOpacity style={styles.menuContentTopButtonItem} onPress={liked} activeOpacity={1}>
                <Heart width={29} height={29}/>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuContentTopButtonItem} onPress={saved} activeOpacity={1}>
                <Bookmark width={29} height={29}/>
              </TouchableOpacity>
            </View>
            <View style={styles.menuContentTextButton}>
              <TouchableOpacity onPress={() => closeMenu()} activeOpacity={1}>
                <Text style={styles.menuText}>For you</Text>
              </TouchableOpacity>
              <View style={styles.line}/>
              <TouchableOpacity onPress={following} activeOpacity={1}>
                <Text style={styles.menuText}>Following</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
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
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    padding: 10,
    transformOrigin: 'top left', 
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
