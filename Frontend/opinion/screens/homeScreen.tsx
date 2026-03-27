import { StyleSheet, View  } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Colors } from '../shared/tokens';
import Logo from '../assets/images/logo';
import { Padding } from '../components/padding';
import { ForYouScreen } from './forYouScreen';
import { FeedsTestScreen } from './feedsTestScreen';

export function HomeScreen() {
  const TopTabs = createMaterialTopTabNavigator();
  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <Logo />
      </View>
      <TopTabs.Navigator
        id="TopTabs"
        screenOptions={{
          tabBarActiveTintColor: Colors.black,
          tabBarIndicatorStyle: {backgroundColor: Colors.black},
          tabBarLabelStyle: {fontSize: 15, letterSpacing: 0.5, fontFamily: 'openSansSemiBold'},
          tabBarStyle: {elevation: 0, shadowOpacity: 0},
        }}
      >
        <TopTabs.Screen name="For You" component={ForYouScreen} />
        <TopTabs.Screen name="Following" component={FeedsTestScreen} />
      </TopTabs.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
  },
});
