import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CULTURE } from '../data/culture';
import { PERIODS } from '../logic/periods';
import { parseYear } from '../logic/parseYear';
import { pickWeighted, applyAnswer } from '../logic/weights';
import FilterChips from '../components/FilterChips';
import AnswerButtons from '../components/AnswerButtons';

export default function CultureScreen({ state, setState, showToast }) {
  const [current, setCurrent] = useState(-1);
  const showNextRef = useRef(null);
  const [imgError, setImgError] = useState(false);

  const pool = () => {
    const p = PERIODS.find(x => x.id === state.culture.filter) || PERIODS[0];
    const arr = [];
    for (let i = 0; i < CULTURE.length; i++) if (p.test(parseYear(CULTURE[i].year))) arr.push(i);
    return arr;
  };

  const showNext = () => {
    const p = pool();
    if (!p.length) { setCurrent(-1); return; }
    let idx = -1;
    for (let a = 0; a < 8; a++) {
      idx = pickWeighted(state.culture.weights, p);
      if (idx !== current || p.length === 1) break;
    }
    setCurrent(idx);
    setImgError(false);
    const newSeen = new Set(state.culture.seen);
    newSeen.add(idx);
    setState({ ...state, culture: { ...state.culture, seen: newSeen } });
  };
  showNextRef.current = showNext;

  useEffect(() => { showNext(); }, [state.culture.filter]);

  const answer = (isKnown) => {
    if (current < 0) return;
    const w = [...state.culture.weights];
    const k = [...state.culture.known];
    const { before, after } = applyAnswer(w, k, current, isKnown);
    setState({ ...state, culture: { ...state.culture, weights: w, known: k } });
    showToast(`${isKnown ? '✓' : '✗'} вес ${Math.round(before)} → ${Math.round(after)}`);
    setTimeout(() => showNextRef.current(), 300);
  };

  const item = current >= 0 ? CULTURE[current] : null;

  return (
    <SafeAreaView style={styles.container}>
      <FilterChips
        active={state.culture.filter}
        accent="#6a1b9a"
        onSelect={(id) => setState({ ...state, culture: { ...state.culture, filter: id } })}
      />
      <View style={styles.card}>
        {item ? (
          <>
            <View style={styles.imageBox}>
              {item.img && !imgError ? (
                <Image
                  source={item.img}
                  style={styles.image}
                  onError={() => setImgError(true)}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.fallback}>{item.name}</Text>
              )}
            </View>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.author}>{item.author}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.badge}>{item.year} · вес: {state.culture.weights[current]?.toFixed(1)}</Text>
          </>
        ) : (
          <>
            <Text style={styles.desc}>Нет памятников в этом периоде</Text>
            {pool().length < 1 && (
              <TouchableOpacity onPress={() => setState({ ...state, culture: { ...state.culture, filter: 'all' } })}>
                <Text style={{ color: '#8b1a1a', marginTop: 10 }}>Показать все периоды</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
      <AnswerButtons onKnown={() => answer(true)} onUnknown={() => answer(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f0e8' },
  card: { flex: 1, margin: 12, backgroundColor: '#fffdf8', borderRadius: 18, padding: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e0d6c4' },
  imageBox: { width: '100%', height: 150, borderRadius: 14, marginBottom: 10, backgroundColor: '#e8d5f5', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  fallback: { color: '#6a1b9a', fontSize: 14, fontWeight: '700', textAlign: 'center', paddingHorizontal: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#6a1b9a', marginBottom: 6, textAlign: 'center' },
  author: { fontSize: 15, fontWeight: '700', color: '#2c2416', marginBottom: 6, textAlign: 'center' },
  desc: { fontSize: 13, color: '#7a6f5d', textAlign: 'center', lineHeight: 19 },
  badge: { marginTop: 8, fontSize: 11, color: '#7a6f5d', backgroundColor: '#f5f0e8', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 1, borderColor: '#e0d6c4' },
});