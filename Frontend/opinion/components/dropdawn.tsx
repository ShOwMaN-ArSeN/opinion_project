import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Colors } from '../shared/tokens';
import Align from '../assets/images/align';

export function Dropdown() {
  const [visible, setVisible] = useState(false);

  return (
    <View>
      <TouchableOpacity 
        style={styles.menuIcon} 
        onPress={() => setVisible(true)} 
        activeOpacity={0.7}
      >
        <Align />
      </TouchableOpacity>

      <Modal
        transparent={true}
        visible={visible}
        animationType="fade" // Плавное появление
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          onPress={() => setVisible(false)} 
        >
          <View style={styles.menuContent}>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => { setVisible(false); console.log('Профиль'); }}
            >
              <Text style={styles.menuText}>Профиль</Text>
            </TouchableOpacity>

            <View style={styles.separator} />

            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => { setVisible(false); console.log('Настройки'); }}
            >
              <Text style={styles.menuText}>Настройки</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  menuIcon: {
    paddingRight: 14,
  },
  menuContent: {
    position: 'absolute',
    top: 77,
    left: 10,
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 5,
    width: 180,
    // Тени для iOS и Android
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    fontSize: 16,
    color: '#000',
  },
  separator: {
    height: 1,
    backgroundColor: '#9e2f2f',
    marginHorizontal: 10,
  },
});
