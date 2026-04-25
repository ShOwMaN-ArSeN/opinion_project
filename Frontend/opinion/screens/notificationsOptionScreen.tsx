import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { Padding } from '../components/padding';
import Back from '../assets/images/back';

export function NotificationsOptionsScreen({ navigation }) {
  const [isOn, setIsOn] = useState(null);
  const [like, setLike] = useState(null);
  const [repost, setRepost] = useState(null);
  const [replies, setReplies] = useState(null);
  const [message, setMessage] = useState(null);
  const [newFollower, setNewFollower] = useState(null);
  const [newFollowRequest, setNewFollowRequest] = useState(null);

  const toggleSwitch = () => setIsOn(previousState => !previousState);

  const RadioOption = ({ isSelected, onSelect }) => (
    <TouchableOpacity onPress={onSelect} activeOpacity={1}>
      <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
        {isSelected && <View style={styles.radioInnerPoint} />}
      </View>
    </TouchableOpacity>
  );
  
  return (
    <View style={styles.container}>
     <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Notifications</Text>
      </View>
      <View style={styles.line}/>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.optionTopText}>Push notifications</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>{isOn ? 'On' : 'Off'}</Text>
          <Switch
            trackColor={{ false: Colors.white, true: Colors.black }}
            thumbColor={Colors.white}
            onValueChange={toggleSwitch}
            value={isOn}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>Likes</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={like === 'On'} 
            onSelect={() => setLike('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={like === 'Off'} 
            onSelect={() => setLike('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>Reposts</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={repost === 'On'} 
            onSelect={() => setRepost('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={repost === 'Off'} 
            onSelect={() => setRepost('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>Replies</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={replies === 'On'} 
            onSelect={() => setReplies('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={replies === 'Off'} 
            onSelect={() => setReplies('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>Message</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={message === 'On'} 
            onSelect={() => setMessage('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={message === 'Off'} 
            onSelect={() => setMessage('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>New follower</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={newFollower === 'On'} 
            onSelect={() => setNewFollower('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={newFollower === 'Off'} 
            onSelect={() => setNewFollower('Off')}
          />
        </View>
        <View style={styles.lineSeparator}/>

        <Text style={styles.optionTopText}>New follow request</Text>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>On</Text>
          <RadioOption 
            isSelected={newFollowRequest === 'On'} 
            onSelect={() => setNewFollowRequest('On')} 
          />
        </View>
        <View style={styles.optionRow}>
          <Text style={styles.optionText}>Off</Text>
          <RadioOption 
            isSelected={newFollowRequest === 'Off'} 
            onSelect={() => setNewFollowRequest('Off')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  radioCircle: {
    height: 25,
    width: 25,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: Colors.black,
  },
  radioInnerPoint: {
    height: 15,
    width: 15,
    borderRadius: 20,
    backgroundColor: Colors.black,
  },
  optionTopText: {
    fontSize: 14,
    letterSpacing: 0.5,
    marginLeft: 12,
    fontFamily: 'openSansBold',
    marginTop: 12,
  },
  optionText: {
    fontSize: 14,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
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
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  line: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
  lineSeparator: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.liteGray,
  },
});
