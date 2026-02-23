import { useState } from 'react';
import { StyleSheet, Text, ScrollView, View, TouchableOpacity } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../shared/tokens';
import Home from '../assets/images/home';
import Chats from '../assets/images/chats';
import Plus from '../assets/images/plus';
import Activity from '../assets/images/activity';
import Profile from '../assets/images/profile';

export function ProfileScreen({ navigation }) {
  const [isBarVisible, setIsBarVisible] = useState(true);

  const barScroll = (event) => {
    const velocityY = event.nativeEvent.velocity.y;
    const contentOffsetY = event.nativeEvent.contentOffset.y;

    if (velocityY > 0.3 && contentOffsetY > 10){
      setIsBarVisible(false);
    } else if (velocityY < -0.3){
      setIsBarVisible(true);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          onScroll={barScroll} 
          scrollEventThrottle={16} 
          decelerationRate="normal"
        >
          <View style={styles.content}>

            {Array(70).fill(0).map((_, i) => (
              <Text key={i} style={styles.text}>Profile{i}</Text>
            ))}

          </View>
        </ScrollView>
        
        {isBarVisible &&(
          <View style={styles.bottomBar}>
            <TouchableOpacity onPress={() => {navigation.replace('posts')}}>
              <Home />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {}}>
              <Chats />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {}}>
              <View style={styles.plusBackground}>
                <Plus />
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {}}>
              <Activity />
            </TouchableOpacity>

            <TouchableOpacity>
              <Profile fill={"#000"}/>
            </TouchableOpacity>
          </View>
        )}
       </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    gap: 35,
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 12,
  },
  plusBackground: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: Colors.liteGray,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    paddingHorizontal: 10,
  },
  text: {
    fontSize: 40,
  },
});
