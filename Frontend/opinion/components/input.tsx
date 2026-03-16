import { TextInput, TextInputProps, StyleSheet } from 'react-native';
import { Colors } from '../shared/tokens';

export function Input({ style, ...rest }: TextInputProps) {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholderTextColor={Colors.gray}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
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
});