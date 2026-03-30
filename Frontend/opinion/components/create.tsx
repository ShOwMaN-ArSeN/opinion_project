import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Colors } from '../shared/tokens';

export function Create({ navigation }) {
  const [visible, setVisible] = useState(false);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setVisible()}>
      <View style={styles.headerModal}>
        <TouchableOpacity onPress={() => setIsVisibleName(false)} activeOpacity={1}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTextModal}>Edit name</Text>
        <TouchableOpacity onPress={() => saveName()} activeOpacity={1}>
          <Text style={styles.saveText}>Done</Text>
        </TouchableOpacity>
      </View> 
      <View style={styles.line}/>
      <View style={styles.content}>
        <View style={styles.formModal}>
          <Text style={styles.fieldHeaderText}>Name</Text>
          <TextInput 
            keyboardAppearance="light"
            placeholder="Write a name..."
            style={styles.fieldTextModal} 
            placeholderTextColor={Colors.gray} 
            autoFocus={true} 
            value={tempName} 
            maxLength={50}
            onChangeText={(text) => {setTempName(text)}}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({

});
