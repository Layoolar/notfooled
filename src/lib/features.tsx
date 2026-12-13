"use client";

import { createContext, useContext, type ReactNode } from "react";

/** Which server features this site has set up (database, email, reminders). Decided at build time. */
export interface Features {
  db: boolean;
  email: boolean;
  reminders: boolean;
}

const NONE: Features = { db: false, email: false, reminders: false };
const Ctx = createContext<Features>(NONE);

export function FeaturesProvider({ value, children }: { value: Features; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useFeatures = () => useContext(Ctx);
