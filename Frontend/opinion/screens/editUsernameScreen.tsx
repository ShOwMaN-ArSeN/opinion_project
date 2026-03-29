import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput } from 'react-native';
import { Colors } from '../shared/tokens';
import Back from '../assets/images/back'
import { Padding } from '../components/padding';

export function EditUsernameScreen({ navigation, route }) {
  const [username, setUsername] = useState(route.params?.initial || '');

  const save = () => { 
    route.params?.onSave(username);
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <Padding />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBack} onPress={() => {navigation.goBack()}} activeOpacity={1}>
          <Back />
        </TouchableOpacity>
        <Text style={styles.headerText}>Edit username</Text>
          <TouchableOpacity onPress={() => save()} activeOpacity={1}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
      </View> 
      <View style={styles.line}/>
      <View style={styles.content}>
        <View style={styles.form}>
          <Text style={styles.fieldHeaderText}>Username</Text>
          <TextInput 
            placeholder="Write a username..."
            style={styles.fieldText} 
            placeholderTextColor={Colors.gray} 
            autoFocus={true} 
            value={username} 
            maxLength={30}
            onChangeText={(text) => {setUsername(text)
          }}/>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: 30,
    borderRadius: 14,
    borderColor: Colors.liteGray,
    backgroundColor: Colors.liteWhite,
    borderWidth: 1,
    padding: 14,
  },
  fieldHeaderText: {
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.black,
    marginBottom: 4,
  },
  fieldText: {
    height: 30,
    fontSize: 15,
    fontFamily: 'openSansMedium',
    color: Colors.gray,
    marginBottom: 4,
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
    paddingRight: 14,
    paddingLeft: 3,
    borderRadius: 12,
  },
  headerText: {
    margin: 'auto',
    fontSize: 21,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  saveText: {
    fontSize: 16,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    marginRight: 12,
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