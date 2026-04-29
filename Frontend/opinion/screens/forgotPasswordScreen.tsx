import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Padding } from '../components/padding';
import { Input } from '../components/input';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);

  const resetCode = async () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    setEmailError(false);
    let isValid = true;
    if (!email.trim() || !emailRegex.test(email)) {
      setEmailError(true);
      isValid = false;
    }
    try {
      const res = await fetch(`${BASE_URL}/auth/reset_code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        navigation.navigate('confirmReset');
      } else {
        setEmailError(true);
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
            <View style={styles.informationText}>
              <Text style={styles.textOne}>Forget password?</Text>
              <Text style={styles.textTwo}>Enter your email address</Text>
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
            </View>
            <View style={styles.formButton}>
              <ConfirmButton title='Send' onPress={resetCode} />
              <View style={styles.haveAccount}>
                <Text style={styles.haveAccountText}>Go back to</Text>
                <TouchableOpacity activeOpacity={1} onPress={() => navigation.replace('signIn')}>
                  <Text style={styles.touchableSignInText}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View> 
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  informationText: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 190,
    marginTop: 145,
  },
  textOne: {
    fontSize: 38,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
  textTwo: {
    fontSize: 23,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
  },
  touchableSignInText: {
    fontSize: 18,
    color: Colors.black,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
    textDecorationLine: 'underline', 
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
  container: {
    paddingHorizontal: 30,
    alignItems: 'center',
    paddingBottom: 10,
  },
  formEnter: {
    width: '100%',
    gap: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  formButton: {
    gap: 15,
    alignItems: 'center',
    width: '100%',
  },
});
