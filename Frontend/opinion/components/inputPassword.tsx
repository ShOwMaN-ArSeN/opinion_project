import { TextInput, TextInputProps, StyleSheet, View, Pressable } from 'react-native';
import { Colors } from '../shared/tokens';
import { useState } from 'react';
import EyeClose from '../assets/images/eyeClose';
import EyeOpen from '../assets/images/eyeOpen';

export function InputPassword({ style, ...rest }: TextInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  return(
    <View style={styles.inputContent}>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={Colors.gray}
        secureTextEntry={!isPasswordVisible}
        {...rest}
      />
      <Pressable 
        style={styles.eye}
        onPress={() => setIsPasswordVisible(!isPasswordVisible)} 
      >
        {isPasswordVisible ? <EyeOpen /> : <EyeClose />}
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  inputContent: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  input: {
    backgroundColor: Colors.liteGray,
    width: '100%',
    letterSpacing: 0.5,
    height: 60,  
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 17,
    fontFamily: 'openSansSemiBold',
  },
  eye: {
    position: 'absolute',
    right: 20,
  }
});