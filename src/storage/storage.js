import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'history_v1';

export async function loadState(defaults) {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const result = { ...defaults, mode: parsed.mode || defaults.mode };
    for (const k of ['dates', 'culture', 'terms']) {
      if (parsed[k]) {
        result[k] = {
          weights: parsed[k].weights?.length === defaults[k].weights.length
            ? parsed[k].weights : defaults[k].weights,
          known: parsed[k].known?.length === defaults[k].known.length
            ? parsed[k].known : defaults[k].known,
          filter: parsed[k].filter || 'all',
          seen: new Set(parsed[k].seen || []),
        };
      }
    }
    return result;
  } catch (e) {
    return defaults;
  }
}

export async function saveState(state) {
  try {
    const out = { mode: state.mode };
    for (const k of ['dates', 'culture', 'terms']) {
      out[k] = {
        weights: state[k].weights,
        known: state[k].known,
        filter: state[k].filter,
        seen: Array.from(state[k].seen),
      };
    }
    await AsyncStorage.setItem(KEY, JSON.stringify(out));
  } catch (e) {}
}