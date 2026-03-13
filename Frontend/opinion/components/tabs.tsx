import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useState } from 'react';
import { Colors } from '../shared/tokens';

type TabsProps = {
  onTabChange: (tab: string) => void;
}
export function Tabs({ onTabChange }: TabsProps) {
  const [activeTab, setaActiveTab] = useState('Opines');

  const tabPress = (tab: string) => {
    setaActiveTab(tab);
    onTabChange(tab);
  }
  
  return(
    <View style={styles.container}>
      {['Opines', 'Replies', 'Media', 'Reposts'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && styles.activeTab]}
          onPress={() => tabPress(tab)}
        >
          <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: Colors.black,
    paddingVertical: 12,
  },
  tabText: {
    color: Colors.black,
  },
  activeTabText: {
    color: Colors.gray,
  },
  activeTab: {
    borderBottomColor: Colors.gray,
  }
});