'use client';

import { useMemo, useSyncExternalStore } from 'react';

export type ReadingPosition = { chapter: number; paragraph: string; updated: number };
export type SavedNote = { id: string; work: string; chapter: number; paragraph: string; excerpt: string; note: string };
type Settings = { theme: 'paper' | 'light' | 'dark'; size: number; spacing: number; width: number };
export type ReaderState = {
  version: 1;
  favorites: string[];
  readingList: string[];
  visited: string[];
  progress: Record<string, ReadingPosition>;
  spoilers: Record<string, number>;
  bookmarks: SavedNote[];
  notes: SavedNote[];
  settings: Settings;
};

const key = 'dostoevsky-reader-v1';
const changed = 'dostoevsky-reader-change';
const empty: ReaderState = { version: 1, favorites: [], readingList: [], visited: [], progress: {}, spoilers: {}, bookmarks: [], notes: [],
  settings: { theme: 'paper', size: 18, spacing: 1.85, width: 680 } };
let memory: string | null = null;

function snapshot() {
  try { return localStorage.getItem(key) ?? memory; } catch { return memory; }
}
function serverSnapshot() { return null; }
function subscribe(listener: () => void) {
  const storageListener = (event: StorageEvent) => { if (event.key === key || event.key === null) listener(); };
  window.addEventListener('storage', storageListener);
  window.addEventListener(changed, listener);
  return () => { window.removeEventListener('storage', storageListener); window.removeEventListener(changed, listener); };
}
function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
const text = (value: unknown, length = 5000): value is string => typeof value === 'string' && value.length <= length;
const index = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const safeId = (value: string) => /^[a-z0-9][a-z0-9-]*$/u.test(value);
const localPath = (value: unknown): value is string => text(value, 180) && /^\/[a-z0-9][a-z0-9/-]*$/u.test(value);
function notes(value: unknown): value is SavedNote[] {
  return Array.isArray(value) && value.length <= 2500 && value.every((item) => isRecord(item) && text(item.id, 180) && text(item.work, 100) && safeId(item.work) && index(item.chapter) && text(item.paragraph, 100) && text(item.excerpt) && text(item.note));
}
function inRange(value: unknown, min: number, max: number): value is number { return typeof value === 'number' && value >= min && value <= max; }

export function parseReader(raw: string): ReaderState {
  const state: unknown = JSON.parse(raw);
  if (!isRecord(state) || state.version !== 1) throw new Error('Версия файла не поддерживается.');
  for (const property of ['favorites', 'readingList', 'visited']) {
    const list = state[property];
    if (!Array.isArray(list) || list.length > 2500 || !list.every(localPath)) throw new Error('В файле есть некорректные ссылки.');
  }
  if (!isRecord(state.progress) || !Object.entries(state.progress).every(([id, entry]) => safeId(id) && isRecord(entry) && index(entry.chapter) && text(entry.paragraph, 100) && index(entry.updated))) throw new Error('В файле есть некорректные позиции чтения.');
  if (!isRecord(state.spoilers) || !Object.entries(state.spoilers).every(([id, value]) => safeId(id) && index(value))) throw new Error('В файле есть некорректные настройки спойлеров.');
  if (!notes(state.notes) || !notes(state.bookmarks)) throw new Error('В файле есть некорректные заметки или закладки.');
  if (!isRecord(state.settings) || !['paper','light','dark'].includes(String(state.settings.theme)) || !inRange(state.settings.size, 14, 28) || !inRange(state.settings.spacing, 1.4, 2.5) || !inRange(state.settings.width, 420, 950)) throw new Error('В файле есть некорректные настройки читалки.');
  return state as ReaderState;
}
function fromSnapshot(raw: string | null) {
  if (!raw) return empty;
  try { return parseReader(raw); } catch { return empty; }
}
export function useReader() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => fromSnapshot(raw), [raw]);
}
export function saveReader(update: (state: ReaderState) => ReaderState) {
  const raw = JSON.stringify(update(fromSnapshot(snapshot())));
  memory = raw;
  try { localStorage.setItem(key, raw); } catch { /* Keep the current session usable if storage is unavailable. */ }
  window.dispatchEvent(new Event(changed));
}
export function togglePath(field: 'favorites' | 'readingList', href: string) {
  saveReader((state) => ({ ...state, [field]: state[field].includes(href) ? state[field].filter((item) => item !== href) : [...state[field], href] }));
}
