export const PERIODS = [
  { id: 'all', label: 'Все', test: () => true },
  { id: 'ix-xii', label: 'IX–XII вв.', test: y => y >= 800 && y < 1200 },
  { id: 'xiii-xv', label: 'XIII–XV вв.', test: y => y >= 1200 && y < 1500 },
  { id: 'xvi', label: 'XVI век', test: y => y >= 1500 && y < 1600 },
  { id: 'xvii', label: 'XVII век', test: y => y >= 1600 && y < 1700 },
  { id: 'xviii', label: 'XVIII век', test: y => y >= 1700 && y < 1800 },
  { id: 'xix', label: 'XIX век', test: y => y >= 1800 && y < 1900 },
  { id: 'xx', label: 'XX век', test: y => y >= 1900 && y <= 2000 },
  { id: 'empire', label: 'Империя', test: y => y >= 1721 && y <= 1917 },
  { id: 'ussr', label: 'СССР', test: y => y >= 1917 && y <= 1991 },
];