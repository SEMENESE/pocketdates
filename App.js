import React, { useEffect, useState } from 'react';
import { StatusBar, Text, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DATES } from './src/data/dates';
import { CULTURE } from './src/data/culture';
import { TERMS } from './src/data/terms';
import { INITIAL } from './src/logic/weights';
import { loadState, saveState } from './src/storage/storage';
import CardsScreen from './src/screens/CardsScreen';
import QuizScreen from './src/screens/QuizScreen';
import CultureScreen from './src/screens/CultureScreen';
import TermsScreen from './src/screens/TermsScreen';
import Toast from './src/components/Toast';

const Tab = createBottomTabNavigator();

const defaultState = () => ({
  mode: 'cards',
  dates: { weights: new Array(DATES.length).fill(INITIAL), known: new Array(DATES.length).fill(false), filter: 'all', seen: new Set() },
  culture: { weights: new Array(CULTURE.length).fill(INITIAL), known: new Array(CULTURE.length).fill(false), filter: 'all', seen: new Set() },
  terms: { weights: new Array(TERMS.length).fill(INITIAL), known: new Array(TERMS.length).fill(false), filter: 'all', seen: new Set() },
});

export default function App() {
  const [state, setState] = useState(defaultState());
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const loaded = await loadState(defaultState());
      setState(loaded);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) saveState(state);
  }, [state, ready]);

  const showToast = (message) => {
    setToast({ visible: true, message });
    setTimeout(() => setToast({ visible: false, message }), 1600);
  };

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor="#f5f0e8" />
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: '#8b1a1a',
              tabBarInactiveTintColor: '#7a6f5d',
              tabBarStyle: { backgroundColor: '#fffdf8', borderTopColor: '#e0d6c4' },
            }}
          >
            <Tab.Screen name="Даты" options={{ tabBarIcon: () => <Text>🃏</Text> }}>
              {() => <CardsScreen state={state} setState={setState} showToast={showToast} />}
            </Tab.Screen>
            <Tab.Screen name="Викторина" options={{ tabBarIcon: () => <Text>🎯</Text>, tabBarActiveTintColor: '#f57f17' }}>
              {() => <QuizScreen state={state} setState={setState} showToast={showToast} />}
            </Tab.Screen>
            <Tab.Screen name="Культура" options={{ tabBarIcon: () => <Text>🏛️</Text>, tabBarActiveTintColor: '#6a1b9a' }}>
              {() => <CultureScreen state={state} setState={setState} showToast={showToast} />}
            </Tab.Screen>
            <Tab.Screen name="Термины" options={{ tabBarIcon: () => <Text>📖</Text>, tabBarActiveTintColor: '#00695c' }}>
              {() => <TermsScreen state={state} setState={setState} showToast={showToast} />}
            </Tab.Screen>
          </Tab.Navigator>
        </NavigationContainer>
        <Toast message={toast.message} visible={toast.visible} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});