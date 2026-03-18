import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { Padding } from '../components/padding';
import { SearchField } from '../components/searchField'
import Back from '../assets/images/back'


export function UserSearchScreen({ navigation }) {
  return (
    <View style={styles.container}>
     <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Search user</Text>
      </View>
      <View style={styles.line}/>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingTop: 4,
    paddingBottom: 9,
  },
  headerIconBack: {
    position: 'absolute',
    left: 2,
    top:-2,
    paddingRight: 14,
    paddingLeft: 3,
    paddingVertical: 7,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 21,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  content: {
    paddingHorizontal: 12,
  },
  line: {
    marginTop: 10,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});

