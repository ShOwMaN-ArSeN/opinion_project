import { TouchableOpacityProps, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors } from '../shared/tokens';

interface confirmButtonProps extends TouchableOpacityProps {
  title: string;
}

export function ConfirmButton({title, ...props}: confirmButtonProps) {
  return(
    <TouchableOpacity style={styles.confirmButton} activeOpacity={0.7} {...props}>
      <Text style={styles.confirmButtonText}>{title}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  confirmButton: {
    backgroundColor: Colors.black,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 60, 
    width: '100%',
  },
  confirmButtonText: {
    fontSize: 18,
    letterSpacing: 0.5,
    fontWeight: '500',
    color: Colors.white,
    fontFamily: 'openSansSemiBold',
  },
});