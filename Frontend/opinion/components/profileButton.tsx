import { TouchableOpacityProps, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors } from '../shared/tokens';

interface profileButtonProps extends TouchableOpacityProps {
  title: string;
}

export function ProfileButton({title, onPress, ...props}: profileButtonProps) {
  return(
    <TouchableOpacity style={styles.confirmButton} activeOpacity={1} {...props} onPress={onPress}>
      <Text style={styles.confirmButtonText}>{title}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  confirmButton: {
    backgroundColor: Colors.liteGray,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 32, 
    width: 175,
  },
  confirmButtonText: {
    fontSize: 14,
    letterSpacing: 0.5,
    color: Colors.black,
    fontFamily: 'openSansSemiBold',
  },
});