import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function AnswerButtons({ onKnown, onUnknown }) {
  return (
    <View style={styles.row}>
      <TouchableOpacity style={[styles.btn, styles.known]} onPress={onKnown}>
        <Text style={styles.txt}>✓ Запомнил</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.btn, styles.unknown]} onPress={onUnknown}>
        <Text style={styles.txt}>✗ Не запомнил</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  btn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  known: { backgroundColor: '#2e7d32' },
  unknown: { backgroundColor: '#c62828' },
  txt: { color: '#fff', fontSize: 15, fontWeight: '700' },
});