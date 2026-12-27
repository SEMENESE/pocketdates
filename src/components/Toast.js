import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';

export default function Toast({ message, visible, onHide }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => { if (!visible) onHide?.(); });
  }, [visible]);

  return (
    <Animated.View style={[styles.box, { opacity }]} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', bottom: 60, alignSelf: 'center', backgroundColor: 'rgba(44,36,22,0.95)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, maxWidth: '90%' },
  text: { color: '#fff', fontSize: 14, fontWeight: '600', textAlign: 'center' },
});