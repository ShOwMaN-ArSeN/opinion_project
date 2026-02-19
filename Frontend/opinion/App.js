import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, Image, View, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto"/>
        <View style={styles.logo}>
          <Image style={styles.logoImage} source={require('./assets/images/logo.jpg')}/>
          <Text style={styles.logoText}>Opinion</Text>
        </View>

        <View style={styles.formEnter}>
          <TextInput style={styles.input}
            placeholder="Your Email"
            placeholderTextColor="#6e6e6e"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput style={styles.input}
            placeholder="Your Password"
            placeholderTextColor="#6e6e6e"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
          />
        </View>

        <View style={styles.formButton}>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.forgotPassword}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.signInButton} activeOpacity={0.7}>
              <Text style={styles.signInButtonText}>Sing In</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.signInGoogleButton} activeOpacity={0.7}>
            <View style={styles.signInGoogleButtonContent}>
              <Image source={require('./assets/images/google.png')} style={styles.signInGoogleIcon}/>
              <Text style={styles.signInGoogleButtonText}>Sign In With Google</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.createNewAccount}>Don' have an account?</Text>
          </TouchableOpacity>
        </View> 
       </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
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
    fontSize: 55,
    letterSpacing: 0.9,
    fontWeight: '500',
  },
  formEnter: {
    width: '100%',
    gap: 15,
    alignItems: 'center',
    marginBottom: 35,
  },
  input: {
    backgroundColor: '#e3e4e6',
    width: '100%',
    height: 60,  
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 18,
  },
  formButton: {
    gap: 15,
    alignItems: 'center',
    width: '100%',
  },
  forgotPassword: {
    fontSize: 18,
    letterSpacing: 0.9,
    fontWeight: '500',
  },
  signInButton: {
    backgroundColor: '#000000',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 60, 
    width: '100%',
  },
  signInButtonText: {
    fontSize: 18,
    letterSpacing: 0.9,
    fontWeight: '500',
    color: '#ffffff',
  },
  signInGoogleButton: {
    backgroundColor: '#e3e4e6',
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
    width: 25,
    height: 25,
    marginRight: 12,
  },
  signInGoogleButtonText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#000000',
  },
  createNewAccount: {
    fontSize: 18,
    letterSpacing: 0.9,
    fontWeight: '500',
  },
});
