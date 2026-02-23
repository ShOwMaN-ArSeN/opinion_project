import { TouchableOpacityProps, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface touchableTextProps extends TouchableOpacityProps {
  title: string;
}

export function TouchableText({title, ...props}: touchableTextProps) {
  return(
    <TouchableOpacity activeOpacity={0.7} {...props}>
      <Text style={styles.touchableText}>{title}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  touchableText: {
    fontSize: 18,
    letterSpacing: 0.5,
    fontWeight: '500',
    fontFamily: 'openSansSemiBold',
  },
});