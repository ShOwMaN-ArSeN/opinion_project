import { useState } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Input } from '../components/input';
import { InputPassword } from '../components/inputPassword';
import { TouchableText } from '../components/touchableText';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';

export function SignInScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.logo}>
          <Image style={styles.logoImage} source={require('../assets/images/logo.jpg')}/>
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
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <View style={styles.formButton}>
          <TouchableText title="Forgot password?" />

          <ConfirmButton title='Sing In' 
            onPress={() => navigation.replace('posts')}
          />

          <TouchableOpacity style={styles.signInGoogleButton} activeOpacity={0.7}>
            <View style={styles.signInGoogleButtonContent}>
              <Image source={require('../assets/images/google.png')} style={styles.signInGoogleIcon}/>
              <Text style={styles.signInGoogleButtonText}>Sign In With Google</Text>
            </View>
          </TouchableOpacity>

          <TouchableText title="Don't have an account?" 
            onPress={() => navigation.replace('signUp')}
          />
        </View> 
       </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 80,
  },
  logoImage: {
    width: 90,
    height: 90,
  },
  logoText: {
    fontSize: 60,
    letterSpacing: 0.5,
    fontWeight: '500',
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
    marginRight: 12,
  },
  signInGoogleButtonText: {
    fontSize: 18,
    fontWeight: '500',
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
});
