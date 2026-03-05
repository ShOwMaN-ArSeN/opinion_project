import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, Button, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';

export function CreateScreen({navigation}) {
  return (
    <View style={styles.container}>
      <Padding />
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
            <Text style={styles.headerTextCansel}>Cansel</Text>
          </TouchableOpacity>
          <Text style={styles.headerText}>New Opine</Text>
        </View> 
        <View style={styles.line}/>
        <View style={styles.content}>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingTop: 4,
    paddingBottom: 9,
  },
  headerBack: {
    position: 'absolute',
    left: 15,
    top: 0,
    paddingRight: 10,
    paddingLeft: 10,
    paddingVertical: 7,
    borderRadius: 12,

  },
  headerTextCansel: {
    margin: 'auto',
    fontSize: 15,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  headerText: {
    margin: 'auto',
    fontSize: 17,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  content: {
    paddingHorizontal: 12,
  },
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});

