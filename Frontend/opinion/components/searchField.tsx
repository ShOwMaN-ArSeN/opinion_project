import { TextInput, StyleSheet } from 'react-native';
import { useState } from 'react';
import { Colors } from '../shared/tokens';

export function SearchField() {
  const [search, setSearch] = useState('');
  
  return(
    <TextInput
      value={search}
      onChangeText={setSearch}
      style={styles.search}
      placeholder="Search"
      maxLength={100}
      placeholderTextColor={Colors.gray}
    />
  )
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.liteGray,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 9,
    height: 42,
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
  },
});