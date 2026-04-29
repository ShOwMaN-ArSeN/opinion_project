import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Padding } from '../components/padding';
import { InputPassword } from '../components/inputPassword';
import { ConfirmButton } from '../components/confirmButton';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function NewPasswordScreen({ navigation, route }) {
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState(false);
  const [confPassError, setConfPassError] = useState(false);
  const email = route.params.email;
  const code = route.params.code;

  const newPassword = async () => {
    setPassError(false);
    setConfPassError(false);
    let isValid = true;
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
      const res = await fetch(`${BASE_URL}/auth/reset_password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, pass, code })
      });
      if (res.ok) {
        navigation.replace('signIn')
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
              <Text style={styles.textOne}>Reset password</Text>
              <Text style={styles.textTwo}>Enter new password</Text>
            </View>
            <View style={styles.formEnter}>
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
              <ConfirmButton title='Reset' onPress={newPassword} />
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
    marginBottom: 116,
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
    backgroundColor: Colors.white,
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