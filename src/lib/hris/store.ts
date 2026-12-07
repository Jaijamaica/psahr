import { useSyncExternalStore } from "react";
import type { Employee, EmployeeInput, Settings } from "./types";
import { defaultSettings, seedEmployees } from "./seed";

/**
 * Single local data source for the whole app (browser storage).
 * Swap this module for a backend later; screens only use these exports.
 */
const KEY = "mini-hris-v1";

export interface HrisState {
  employees: Employee[];
  settings: Settings;
}

let state: HrisState | null = null;
const listeners = new Set<() => void>();

function initial(): HrisState {
  return { employees: seedEmployees, settings: defaultSettings };
}

function read(): HrisState {
  if (!state) {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? (JSON.parse(raw) as HrisState) : initial();
      state.settings = { ...defaultSettings, ...state.settings };
    } catch {
      state = initial();
    }
  }
  return state;
}

function write(next: HrisState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    throw new Error("Storage is full. Remove large files or photos and try again.");
  }
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Returns null during server render, then the stored data. */
export function useHris() {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function createEmployee(input: EmployeeInput): Employee {
  const s = read();
  const now = new Date().toISOString();
  const emp: Employee = { ...input, id: crypto.randomUUID(), archived: false, createdAt: now, updatedAt: now };
  write({ ...s, employees: [emp, ...s.employees] });
  return emp;
}

export function updateEmployee(id: string, input: EmployeeInput) {
  const s = read();
  write({
    ...s,
    employees: s.employees.map((e) => (e.id === id ? { ...e, ...input, updatedAt: new Date().toISOString() } : e)),
  });
}

export function setArchived(id: string, archived: boolean) {
  const s = read();
  write({
    ...s,
    employees: s.employees.map((e) => (e.id === id ? { ...e, archived, updatedAt: new Date().toISOString() } : e)),
  });
}

export function saveSettings(settings: Settings) {
  write({ ...read(), settings });
}

export function resetData() {
  write(initial());
}
