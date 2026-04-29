import { useState } from 'react';
import { StyleSheet, Text, Image, View, KeyboardAvoidingView, ScrollView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Padding } from '../components/padding';
import { Input } from '../components/input';
import { InputPassword } from '../components/inputPassword';
import { TouchableText } from '../components/touchableText';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';
import { initiateSocketConnection } from '../shared/socket';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

export function SignInScreen({ navigation, route }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [passError, setPassError] = useState(false);
  const [serverError, setServerError] = useState('');
  const { setUserToken, setUserId } = route.params;

  async function permissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      return null;
    }
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    return token;
  }

  const signIn = async () => {
    const pushToken = await permissions();
    if (pushToken) {
      await SecureStore.setItemAsync('push_token', pushToken);
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    setEmailError(false);
    setPassError(false);
    let isValid = true;
    if (!email.trim() || !emailRegex.test(email)) {
      setEmailError(true);
      isValid = false;
    }
    if (!pass.trim()) {
      setPassError(true);
      isValid = false;
    }
    if (!isValid) return;
    try {
      const res = await fetch(`${BASE_URL}/auth/sign_in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          pass,
          push_token: pushToken
        })
      });
      const data = await res.json();
      if (res.ok) {
        await SecureStore.setItemAsync("access_token", String(data.access_token));
        await SecureStore.setItemAsync("refresh_token", String(data.refresh_token));
        initiateSocketConnection(data.access_token);
        setUserId(data.user_id); 
        setUserToken(data.access_token);
        navigation.replace('bottom');
      } else {
        setServerError(data.message);
        if (serverError.includes('email')) {
          setEmailError(true);
        } else if (serverError.includes('password')) {
          setPassError(true);
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: Colors.white }}>
      <ScrollView contentContainerStyle={styles.container} bounces={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ width: '100%', alignItems: 'center' }}>
            <Padding />
            <View style={styles.logo}>
              <Image style={styles.logoImage} source={require('../assets/images/logo.png')}/>
              <Text style={styles.logoText}>Opinion</Text>
            </View>
            <View style={styles.formEnter}>
              <Input 
                placeholder="Your Email"
                keyboardAppearance="light"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setEmailError(false);
                }}
                style={emailError && { borderColor: 'red', borderWidth: 2 }}
              />
              <InputPassword 
                placeholder="Your Password"
                keyboardAppearance="light"
                value={pass}
                onChangeText={(text) => {
                  setPass(text);
                  setPassError(false);
                }}
                style={passError && { borderColor: 'red', borderWidth: 2 }}
              />
            </View>
            <View style={styles.formButton}>
              <ConfirmButton title='Sing In' onPress={signIn} />
              <TouchableText title="Don't have an account?" onPress={() => navigation.navigate('signUp')}/>
              <TouchableText title="Forget password?" onPress={() => navigation.navigate('reset')}/>
            </View> 
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 30,
    backgroundColor: Colors.white,
    alignItems: 'center',
    paddingTop: 150,
    paddingBottom: 10, 
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 55,
  },
  logoImage: {
    width: 90,
    height: 90,
  },
  logoText: {
    fontSize: 60,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  formEnter: {
    width: '100%',
    gap: 15,
    alignItems: 'center',
    marginBottom: 45,
  },
  formButton: {
    gap: 15,
    alignItems: 'center',
    width: '100%',
  },
});
