import { useState, useCallback, useMemo, useRef, useEffect  } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity, DeviceEventEmitter, Linking, Alert } from 'react-native';
import { Colors } from '../shared/tokens';
import SideMenu from '../assets/images/sideMenu';
import Search from '../assets/images/search';
import { ProfileButton } from '../components/profileButton';
import { Edit } from '../components/edit';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import { BASE_URL } from '../shared/tokens';
import { UserPost } from '../components/userPost';
import { Post } from '../components/post';
import { Tabs, MaterialTabBar, MaterialTabItem  } from 'react-native-collapsible-tab-view';
import { BottomSheetView, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { Follows } from '../components/follows';

export function VisitedProfileScreen({ navigation }) {

  return (
    <View style={styles.container}>
      <Padding />
      
    </View>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: Colors.white,
  },
  bottomContent: {
    paddingTop: 5,
    flex: 1,
  },
  empty: {
    flex: 1, 
    alignItems: 'center', 
    marginTop: 50,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  profileInfoHeader: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileText: {
    marginLeft: 12,
    width: '80%',
  },
  userPhoto: {
    width: 70,
    height: 70,
    borderRadius: 50,
  },
  fullName: {
    fontSize: 23,
    fontFamily: 'openSansBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  biography: {
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
    marginTop: 10,
  },
  profileLinksText: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  profileLinks: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    backgroundColor: Colors.white,
  },
  profileFlatList: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideMenuIcon: {
    paddingRight: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  analitycsIcon: {
    paddingLeft: 3,
    paddingVertical: 5,
    borderRadius: 12,
  },
  profileButton: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  line: {
    marginTop: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});