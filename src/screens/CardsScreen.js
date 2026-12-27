import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DATES } from '../data/dates';
import { PERIODS } from '../logic/periods';
import { parseYear } from '../logic/parseYear';
import { pickWeighted, applyAnswer } from '../logic/weights';
import FilterChips from '../components/FilterChips';
import AnswerButtons from '../components/AnswerButtons';
export default function CardsScreen({ state, setState, showToast }) {
  const [current, setCurrent] = useState(-1);
  const showNextRef = useRef(null);

  const pool = () => {
    const p = PERIODS.find(x => x.id === state.dates.filter) || PERIODS[0];
    const arr = [];
    for (let i = 0; i < DATES.length; i++) if (p.test(parseYear(DATES[i].year))) arr.push(i);
    return arr;
  };

  const showNext = () => {
    const p = pool();
    if (!p.length) { setCurrent(-1); return; }
    let idx = -1;
    for (let a = 0; a < 8; a++) {
      idx = pickWeighted(state.dates.weights, p);
      if (idx !== current || p.length === 1) break;
    }
    setCurrent(idx);
    const newSeen = new Set(state.dates.seen);
    newSeen.add(idx);
    setState({ ...state, dates: { ...state.dates, seen: newSeen } });
  };
  showNextRef.current = showNext;

  useEffect(() => { showNext(); }, [state.dates.filter]);

  const answer = (isKnown) => {
    if (current < 0) return;
    const w = [...state.dates.weights];
    const k = [...state.dates.known];
    const { before, after } = applyAnswer(w, k, current, isKnown);
    setState({ ...state, dates: { ...state.dates, weights: w, known: k } });
    showToast(`${isKnown ? '✓' : '✗'} вес ${Math.round(before)} → ${Math.round(after)}`);
    setTimeout(() => showNextRef.current(), 300);
  };

  const requestWidget = async () => {
    try {
      const WidgetPicker = require('react-native-widget-picker').default;
      const supported = await WidgetPicker.isRequestPinAppWidgetSupported();
      if (supported) {
        await WidgetPicker.requestPinAppWidget('HistoryDatesWidget');
        showToast('✓ Виджет добавлен');
      } else {
        showToast('Лаунчер не поддерживает. Зажмите рабочий стол → Виджеты');
      }
    } catch (e) {
      showToast('Зажмите рабочий стол → Виджеты → Исторические даты');
    }
  };

  const item = current >= 0 ? DATES[current] : null;

  return (
    <SafeAreaView style={styles.container}>
      <FilterChips
        active={state.dates.filter}
        accent="#8b1a1a"
        onSelect={(id) => setState({ ...state, dates: { ...state.dates, filter: id } })}
      />
      <View style={styles.card}>
        {item ? (
          <>
            <Text style={styles.year}>{item.year}</Text>
            <Text style={styles.event}>{item.event}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.badge}>вес: {state.dates.weights[current]?.toFixed(1)}</Text>
          </>
        ) : (
          <Text style={styles.desc}>Нет дат в этом периоде</Text>
        )}
      </View>
      <AnswerButtons onKnown={() => answer(true)} onUnknown={() => answer(false)} />
      <TouchableOpacity style={styles.widgetBtn} onPress={requestWidget}>
        <Text style={styles.widgetTxt}>📌 Создать виджет на рабочем столе</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f0e8' },
  card: {
    flex: 1,
    margin: 12,
    backgroundColor: '#fffdf8',
    borderRadius: 18,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0d6c4',
  },
  year: { fontSize: 46, fontWeight: '800', color: '#8b1a1a', marginBottom: 12, textAlign: 'center' },
  event: { fontSize: 20, fontWeight: '700', color: '#2c2416', marginBottom: 8, textAlign: 'center' },
  desc: { fontSize: 14, color: '#7a6f5d', textAlign: 'center', lineHeight: 20 },
  badge: {
    marginTop: 10,
    fontSize: 11,
    color: '#7a6f5d',
    backgroundColor: '#f5f0e8',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0d6c4',
  },
  widgetBtn: {
    marginHorizontal: 12,
    marginBottom: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#8b1a1a',
    alignItems: 'center',
    backgroundColor: '#fffdf8',
  },
  widgetTxt: { color: '#2c2416', fontSize: 12, fontWeight: '700' },
});