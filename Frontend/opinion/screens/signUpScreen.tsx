import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Padding } from '../components/padding';
import { Input } from '../components/input';
import { InputPassword } from '../components/inputPassword';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function SignUpScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passError, setPassError] = useState(false);
  const [confPassError, setConfPassError] = useState(false);

  const signUp = async () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    setNameError(false);
    setEmailError(false);
    setPassError(false);
    setConfPassError(false);
    let isValid = true;
    if (!name.trim()) {
      setNameError(true);
      isValid = false;
    }
    if (name.length > 50) {
      setNameError(true);
      isValid = false;
    }
    if (!email.trim() || !emailRegex.test(email)) {
      setEmailError(true);
      isValid = false;
    }
    if (!pass.trim()) {
      setPassError(true);
      isValid = false;
    }
    if (!confirmPass.trim()) {
      setConfPassError(true);
      isValid = false;
    }
    if(pass !== confirmPass) {
      setPassError(true);
      setConfPassError(true);
      isValid = false;
    }
    if (!isValid) return;
    try {
      const res = await fetch(`${BASE_URL}/auth/sign_up`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          pass
        })
      });
      if (res.ok) {
        navigation.replace('signIn')
      }
    } catch (error) {
      console.log(error);
    }
  };
  
  return (
    <View style={styles.main}>
      <Padding />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: Colors.white }}>
        <ScrollView contentContainerStyle={styles.container} bounces={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{ width: '100%', alignItems: 'center' }}>
              <View style={styles.informationText}>
                <Text style={styles.textOne}>Create your</Text>
                <Text style={styles.textTwo}>account</Text>
              </View>
              <View style={styles.formEnter}>
                <Input 
                  placeholder="Enter Name"
                  keyboardAppearance="light"
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    setNameError(false);
                  }}
                  style={nameError && { borderColor: 'red', borderWidth: 2 }}
                />
                <Input 
                  placeholder="Enter Email"
                  keyboardAppearance="light"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setEmailError(false);
                  }}
                  style={emailError && { borderColor: 'red', borderWidth: 2 }}
                />
                <InputPassword 
                  placeholder="Enter Password"
                  keyboardAppearance="light"
                  value={pass}
                  onChangeText={(text) => {
                    setPass(text);
                    setPassError(false);
                  }}
                  style={passError && { borderColor: 'red', borderWidth: 2 }}
                />
                <InputPassword 
                  placeholder="Confirm Password"
                  keyboardAppearance="light"
                  value={confirmPass}
                  onChangeText={(text) => {
                    setConfirmPass(text);
                    setConfPassError(false);
                  }}
                  style={confPassError && { borderColor: 'red', borderWidth: 2 }}
                />
              </View>
              <View style={styles.formButton}>
                <ConfirmButton title='Sing Up' onPress={signUp}/>
                <View style={styles.haveAccount}>
                  <Text style={styles.haveAccountText}>Already have an account?</Text>
                  <TouchableOpacity activeOpacity={1} onPress={() => navigation.replace('signIn')}>
                    <Text style={styles.touchableSignInText}>Sign In</Text>
                  </TouchableOpacity>
                </View>
              </View> 
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 30,
    alignItems: 'center',
    paddingBottom: 10,
  },
  informationText: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 30,
  },
  textOne: {
    fontSize: 50,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  textTwo: {
    fontSize: 50,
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
  haveAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  haveAccountText: {
    fontSize: 18,
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  touchableSignInText: {
    fontSize: 18,
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    textDecorationLine: 'underline', 
  },
});
