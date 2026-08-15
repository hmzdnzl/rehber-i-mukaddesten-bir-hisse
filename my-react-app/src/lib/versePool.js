export function flattenVerses(quranData) {
  const result = {};

  quranData.forEach(sure => {
    sure.verses.forEach(ayet => {
      const key = `${sure.id}:${ayet.id}`;

      result[key] = {
        key,
        sureId: sure.id,
        sureName: sure.translation,
        ayetId: ayet.id,
        arabic: ayet.text,
        translation: ayet.translation
      };
    });
  });

  return result;
}

export function loadState() {
  const state = localStorage.getItem('ayetKavanozu_state');
  return state ? JSON.parse(state) : null;
}

export function saveState(state) {
  localStorage.setItem('ayetKavanozu_state', JSON.stringify(state));
}

export function createInitialState(quranData) {
  const havuz = flattenVerses(quranData);
  return { havuz, cikmisAyetler: [], guncelAyet: null };
}

export function drawVerse(state) {
  const keys = Object.keys(state.havuz);
  if (keys.length === 0) {
    return { ...state, error: 'empty' };
  }

  const key = keys[Math.floor(Math.random() * keys.length)];
  const cekilenAyet = state.havuz[key];

  const yeniHavuz = { ...state.havuz };
  delete yeniHavuz[key];
  const yeniCikmisAyetler = [...state.cikmisAyetler, cekilenAyet];

  return {
    havuz: yeniHavuz,
    cikmisAyetler: yeniCikmisAyetler,
    guncelAyet: cekilenAyet
  };
}

export function resetState(quranData) {
  return createInitialState(quranData);
}

