import { createContext, useContext, useState, type ReactNode } from 'react';
import { countries } from './data';

/** The comparison country chosen by the user, shared across all pages. */
const KEY = 'ieo-compare';
const DEFAULT = 'SE';

function initial(): string {
  try {
    const v = localStorage.getItem(KEY);
    if (v && countries.some((c) => c.code === v && v !== 'IE')) return v;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT;
}

const Ctx = createContext<{ compare: string; setCompare: (c: string) => void }>({ compare: DEFAULT, setCompare: () => {} });

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compare, set] = useState(initial);
  const setCompare = (c: string) => {
    set(c);
    try {
      localStorage.setItem(KEY, c);
    } catch {
      /* ignore */
    }
  };
  return <Ctx.Provider value={{ compare, setCompare }}>{children}</Ctx.Provider>;
}

export const useCompare = () => useContext(Ctx);
