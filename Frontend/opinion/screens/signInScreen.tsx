import { useState } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity, TextInput } from 'react-native';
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

export function SignInScreen({ navigation, route  }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [passError, setPassError] = useState(false);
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
      if (res.ok) {
        const data = await res.json();
        await SecureStore.setItemAsync("access_token", String(data.access_token));
        await SecureStore.setItemAsync("refresh_token", String(data.refresh_token));
        initiateSocketConnection(data.access_token);
        setUserId(data.user_id); 
        setUserToken(data.access_token);
        navigation.replace('bottom');
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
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
        <TouchableText title="Forgot password?" />
        <ConfirmButton title='Sing In' onPress={signIn} />
        <TouchableOpacity style={styles.signInGoogleButton} activeOpacity={1}>
          <View style={styles.signInGoogleButtonContent}>
            <Image source={require('../assets/images/google.png')} style={styles.signInGoogleIcon}/>
            <Text style={styles.signInGoogleButtonText}>Sign In With Google</Text>
          </View>
        </TouchableOpacity>
        <TouchableText title="Don't have an account?" 
          onPress={() => navigation.navigate('signUp')}
        />
      </View> 
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 30,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 80,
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
  signInGoogleButton: {
    backgroundColor: Colors.liteGray,
    borderRadius: 12,
    height: 60,
    alignContent: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  signInGoogleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInGoogleIcon: {
    width: 23,
    height: 23,
    marginRight: 7,
  },
  signInGoogleButtonText: {
    fontSize: 18,
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
});
