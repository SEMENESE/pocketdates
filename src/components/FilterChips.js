import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { PERIODS } from '../logic/periods';

export default function FilterChips({ active, onSelect, accent }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.content}
    >
      {PERIODS.map(p => {
        const isActive = p.id === active;
        return (
          <TouchableOpacity
            key={p.id}
            onPress={() => onSelect(p.id)}
            style={[styles.chip, isActive && { backgroundColor: accent, borderColor: accent }]}
          >
            <Text style={[styles.chipText, isActive && { color: '#fff' }]}>{p.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { maxHeight: 44 },
  content: { paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center' },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0d6c4',
    backgroundColor: '#fffdf8',
  },
  chipText: { fontSize: 11, fontWeight: '600', color: '#2c2416' },
});