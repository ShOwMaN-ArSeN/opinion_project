import { useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity, RefreshControl  } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../shared/tokens';

export function CreateScreen() {
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top']} style={styles.container}>

      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
});

