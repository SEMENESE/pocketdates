import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DATES } from '../data/dates';
import { PERIODS } from '../logic/periods';
import { parseYear } from '../logic/parseYear';
import { pickWeighted, pickNearbyDistractors, shuffle } from '../logic/weights';
import FilterChips from '../components/FilterChips';

export default function QuizScreen({ state, setState, showToast }) {
  const [quiz, setQuiz] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ ok: 0, fail: 0, streak: 0 });

  const showNext = () => {
    const p = PERIODS.find(x => x.id === state.dates.filter) || PERIODS[0];
    const pool = [];
    for (let i = 0; i < DATES.length; i++) if (p.test(parseYear(DATES[i].year))) pool.push(i);
    if (pool.length < 3) { setQuiz(null); return; }
    const correct = pickWeighted(state.dates.weights, pool);
    const distractors = pickNearbyDistractors(DATES, pool, correct, 2, 30);
    setQuiz({ correct, options: shuffle([correct, ...distractors]) });
    setAnswered(false);
    setPicked(null);
  };

  const poolLength = () => {
    const p = PERIODS.find(x => x.id === state.dates.filter) || PERIODS[0];
    let n = 0;
    for (let i = 0; i < DATES.length; i++) if (p.test(parseYear(DATES[i].year))) n++;
    return n;
  };

  useEffect(() => { showNext(); }, [state.dates.filter]);

  const pick = (idx) => {
    if (answered || !quiz) return;
    setAnswered(true);
    setPicked(idx);
    const isCorrect = idx === quiz.correct;
    const w = [...state.dates.weights];
    const k = [...state.dates.known];
    const before = w[quiz.correct] ?? 0;
    if (isCorrect) {
      w[quiz.correct] = Math.max(5, before * 0.5);
      k[quiz.correct] = true;
      setScore(s => ({ ok: s.ok + 1, fail: s.fail, streak: s.streak + 1 }));
      showToast(`✓ Верно! вес ${Math.round(before)} → ${Math.round(w[quiz.correct])}`);
    } else {
      w[quiz.correct] = Math.min(1600, before * 2.0);
      k[quiz.correct] = false;
      setScore(s => ({ ok: s.ok, fail: s.fail + 1, streak: 0 }));
      showToast(`✗ Это «${DATES[quiz.correct].event}»`);
    }
    setState({ ...state, dates: { ...state.dates, weights: w, known: k } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <FilterChips
        active={state.dates.filter}
        accent="#f57f17"
        onSelect={(id) => setState({ ...state, dates: { ...state.dates, filter: id } })}
      />
      {!quiz ? (
        <View style={styles.card}>
          <Text style={styles.desc}>Мало дат в периоде (нужно ≥3)</Text>
          {poolLength() < 3 && (
            <TouchableOpacity onPress={() => setState({ ...state, dates: { ...state.dates, filter: 'all' } })}>
              <Text style={{ color: '#8b1a1a', marginTop: 10 }}>Показать все периоды</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.year}>{DATES[quiz.correct].year}</Text>
            <Text style={styles.q}>Какое событие относится к этому году?</Text>
            {quiz.options.map((idx, pos) => {
              const isCorrect = idx === quiz.correct;
              const isPicked = idx === picked;
              let bg = '#f5f0e8', border = '#e0d6c4', color = '#2c2416';
              if (answered) {
                if (isCorrect) { bg = '#2e7d32'; border = '#2e7d32'; color = '#fff'; }
                else if (isPicked) { bg = '#c62828'; border = '#c62828'; color = '#fff'; }
              }
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.option, { backgroundColor: bg, borderColor: border }]}
                  onPress={() => pick(idx)}
                  disabled={answered}
                >
                  <Text style={[styles.letter, { color }]}>{['А', 'Б', 'В'][pos]}</Text>
                  <Text style={{ flex: 1, color, fontSize: 14, fontWeight: '600' }}>{DATES[idx].event}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreText}>✓ {score.ok}</Text>
            <Text style={styles.scoreText}>✗ {score.fail}</Text>
            <Text style={styles.scoreText}>🔥 {score.streak}</Text>
          </View>
          <TouchableOpacity style={styles.nextBtn} onPress={showNext}>
            <Text style={styles.nextTxt}>Дальше →</Text>
          </TouchableOpacity>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f0e8' },
  card: { flex: 1, margin: 12, backgroundColor: '#fffdf8', borderRadius: 18, padding: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e0d6c4' },
  year: { fontSize: 56, fontWeight: '800', color: '#f57f17', marginBottom: 4 },
  q: { fontSize: 13, color: '#7a6f5d', marginBottom: 16, fontWeight: '600' },
  option: { flexDirection: 'row', alignItems: 'center', width: '100%', padding: 14, borderRadius: 12, borderWidth: 1.5, marginBottom: 8 },
  letter: { fontSize: 13, fontWeight: '800', marginRight: 10, width: 20 },
  scoreRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginVertical: 8 },
  scoreText: { fontSize: 14, color: '#7a6f5d', fontWeight: '600' },
  nextBtn: { margin: 12, padding: 14, borderRadius: 12, backgroundColor: '#f9a825', alignItems: 'center' },
  nextTxt: { color: '#2c2416', fontSize: 16, fontWeight: '800' },
  desc: { fontSize: 14, color: '#7a6f5d', textAlign: 'center' },
});