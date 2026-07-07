const KEY = 'financas-edi-state-v2';
const defaultState = { transactions: [], goals: [], investments: [], theme: 'light', profile: { name: 'Usuário', photo: '' } };
export function loadState(){ try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ...defaultState, ...saved, profile: { ...defaultState.profile, ...(saved.profile || {}) } }; } catch { return structuredClone(defaultState); } }
export function saveState(state){ localStorage.setItem(KEY, JSON.stringify(state)); }
export function clearState(){ localStorage.removeItem(KEY); }
