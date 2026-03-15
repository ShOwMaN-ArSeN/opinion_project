import { useState } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity } from 'react-native';
import { Padding } from '../components/padding';
import { Input } from '../components/input';
import { InputPassword } from '../components/inputPassword';
import { TouchableText } from '../components/touchableText';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../shared/tokens';

export function SignInScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const signIn = async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/sign_in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          pass
        })
      });
      const data = await res.json();
      if (res.ok) {
        await SecureStore.setItemAsync("access_token", String(data.access_token));
        await SecureStore.setItemAsync("refresh_token", String(data.refresh_token));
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
          value={email}
          onChangeText={setEmail}
        />
        <InputPassword 
          placeholder="Your Password"
          value={pass}
          onChangeText={setPass}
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
