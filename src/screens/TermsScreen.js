import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TERMS } from '../data/terms';
import { PERIODS } from '../logic/periods';
import { parseYear } from '../logic/parseYear';
import { pickWeighted, applyAnswer } from '../logic/weights';
import FilterChips from '../components/FilterChips';
import AnswerButtons from '../components/AnswerButtons';

export default function TermsScreen({ state, setState, showToast }) {
  const [current, setCurrent] = useState(-1);
  const showNextRef = useRef(null);

  const pool = () => {
    const p = PERIODS.find(x => x.id === state.terms.filter) || PERIODS[0];
    const arr = [];
    for (let i = 0; i < TERMS.length; i++) if (p.test(parseYear(TERMS[i].year))) arr.push(i);
    return arr;
  };

  const showNext = () => {
    const p = pool();
    if (!p.length) { setCurrent(-1); return; }
    let idx = -1;
    for (let a = 0; a < 8; a++) {
      idx = pickWeighted(state.terms.weights, p);
      if (idx !== current || p.length === 1) break;
    }
    setCurrent(idx);
    const newSeen = new Set(state.terms.seen);
    newSeen.add(idx);
    setState({ ...state, terms: { ...state.terms, seen: newSeen } });
  };
  showNextRef.current = showNext;

  useEffect(() => { showNext(); }, [state.terms.filter]);

  const answer = (isKnown) => {
    if (current < 0) return;
    const w = [...state.terms.weights];
    const k = [...state.terms.known];
    const { before, after } = applyAnswer(w, k, current, isKnown);
    setState({ ...state, terms: { ...state.terms, weights: w, known: k } });
    showToast(`${isKnown ? '✓' : '✗'} вес ${Math.round(before)} → ${Math.round(after)}`);
    setTimeout(() => showNextRef.current(), 300);
  };

  const item = current >= 0 ? TERMS[current] : null;

  return (
    <SafeAreaView style={styles.container}>
      <FilterChips
        active={state.terms.filter}
        accent="#00695c"
        onSelect={(id) => setState({ ...state, terms: { ...state.terms, filter: id } })}
      />
      <View style={styles.card}>
        {item ? (
          <>
            <Text style={styles.title}>{item.term}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.badge}>{item.year} · вес: {state.terms.weights[current]?.toFixed(1)}</Text>
          </>
        ) : (
          <Text style={styles.desc}>Нет терминов в этом периоде</Text>
        )}
      </View>
      <AnswerButtons onKnown={() => answer(true)} onUnknown={() => answer(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f0e8' },
  card: { flex: 1, margin: 12, backgroundColor: '#fffdf8', borderRadius: 18, padding: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e0d6c4' },
  title: { fontSize: 28, fontWeight: '800', color: '#00695c', marginBottom: 10, textAlign: 'center' },
  desc: { fontSize: 14, color: '#7a6f5d', textAlign: 'center', lineHeight: 20 },
  badge: { marginTop: 10, fontSize: 11, color: '#7a6f5d', backgroundColor: '#f5f0e8', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 1, borderColor: '#e0d6c4' },
});