import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';

export function ProfileCarousel({ active, onPress }) {
  return(
    <View style={styles.carousel}>
      <TouchableOpacity style={styles.carouselItem} onPress={() => onPress('opine')}>
        <View style={[styles.underLine, { borderBottomColor: active === 'opine' ? Colors.black : 'transparent' }]}>
          <Text style={[styles.carouselItemText, {color: active === 'opine' ? Colors.black : Colors.gray}]}>Opine</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.carouselItem} onPress={() => onPress('replies')}>
        <View style={[styles.underLine, { borderBottomColor: active === 'replies' ? Colors.black : 'transparent' }]}>
          <Text style={[styles.carouselItemText, {color: active === 'replies' ? Colors.black : Colors.gray}]}>Replies</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.carouselItem} onPress={() => onPress('media')}>
        <View style={[styles.underLine, { borderBottomColor: active === 'media' ? Colors.black : 'transparent' }]}>
          <Text style={[styles.carouselItemText, {color: active === 'media' ? Colors.black : Colors.gray}]}>Media</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.carouselItem} onPress={() => onPress('reposts')}>
        <View style={[styles.underLine, { borderBottomColor: active === 'reposts' ? Colors.black : 'transparent' }]}>
          <Text style={[styles.carouselItemText, {color: active === 'reposts' ? Colors.black : Colors.gray}]}>Reposts</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  carousel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  carouselItem: {
    paddingLeft: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  underLine: {
    borderBottomWidth: 2,
    paddingBottom: 3, 
  },
  carouselItemText: {
    fontSize: 14,
    letterSpacing: 0.5,
    fontFamily: 'openSansSemiBold',
  },
});