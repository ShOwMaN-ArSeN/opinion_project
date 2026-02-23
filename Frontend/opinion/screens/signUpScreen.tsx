import { useState } from 'react';
import { StyleSheet, Text, Image, View, TouchableOpacity } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Input } from '../components/input';
import { InputPassword } from '../components/inputPassword';
import { TouchableText } from '../components/touchableText';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';

export function SignUpScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.informationText}>
          <Text style={styles.textOne}>Create your</Text>
          <Text style={styles.textTwo}>account</Text>
        </View>

        <View style={styles.formEnter}>
          <Input 
            placeholder="Enter Name"
            value={name}
            onChangeText={setName}
          />

          <Input 
            placeholder="Enter Email"
            value={email}
            onChangeText={setEmail}
          />

          <InputPassword 
            placeholder="Enter Password"
            value={password}
            onChangeText={setPassword}
          />

          <InputPassword 
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <View style={styles.formButton}>
          <ConfirmButton title='Sing Up'/>

          <TouchableOpacity style={styles.signUpGoogleButton} activeOpacity={0.7}>
            <View style={styles.signUpGoogleButtonContent}>
              <Image source={require('../assets/images/google.png')} style={styles.signUpGoogleIcon}/>
              <Text style={styles.signUpGoogleButtonText}>Sign Up With Google</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.haveAccount}>
            <Text style={styles.haveAccountText}>Already have an account?</Text>

            <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.replace('signIn')}>
              <Text style={styles.touchableSignInText}>Sign In</Text>
            </TouchableOpacity>
          </View>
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
  informationText: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 40,
  },
  textOne: {
    fontSize: 50,
    letterSpacing: 0.5,
    fontWeight: '500',
    fontFamily: 'openSansSemiBold',
  },
  textTwo: {
    fontSize: 50,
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
  signUpGoogleButton: {
    backgroundColor: Colors.liteGray,
    borderRadius: 12,
    height: 60,
    alignContent: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  signUpGoogleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signUpGoogleIcon: {
    width: 23,
    height: 23,
    marginRight: 12,
  },
  signUpGoogleButtonText: {
    fontSize: 18,
    fontWeight: '500',
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  haveAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  haveAccountText: {
    fontSize: 18,
    fontWeight: '500',
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  touchableSignInText: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
    textDecorationLine: 'underline', 
  },
});
