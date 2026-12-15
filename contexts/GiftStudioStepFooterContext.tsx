import React, { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type GiftStudioFooterConfig = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

type ContextValue = {
  footer: GiftStudioFooterConfig | null;
  setFooter: (config: GiftStudioFooterConfig | null) => void;
};

const GiftStudioStepFooterContext = createContext<ContextValue | null>(null);

export function GiftStudioStepFooterProvider({ children }: { children: ReactNode }) {
  const [footer, setFooter] = useState<GiftStudioFooterConfig | null>(null);
  const value = useMemo(() => ({ footer, setFooter }), [footer]);
  return (
    <GiftStudioStepFooterContext.Provider value={value}>{children}</GiftStudioStepFooterContext.Provider>
  );
}

export function useGiftStudioStepFooter() {
  const ctx = useContext(GiftStudioStepFooterContext);
  if (!ctx) {
    throw new Error('useGiftStudioStepFooter: missing GiftStudioStepFooterProvider');
  }
  return ctx;
}