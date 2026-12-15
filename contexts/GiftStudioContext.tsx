import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useGiftStudioProduct } from '@/contexts/GiftStudioProductContext';
import { giftStudioValidateCustomAmountCzk } from '@/utils/shop/giftStudioAmount';
import { MAX_AMOUNT, type DesignId, type VoucherType } from '@/utils/shop/giftStudioOptions';

export interface VoucherDraft {
  type: VoucherType;
  design: DesignId;
  amountMode: 'preset' | 'custom';
  presetAmount: number;
  customAmount: string;
}

export const DEFAULT_DRAFT: VoucherDraft = {
  type: 'digital',
  design: 'classic',
  amountMode: 'custom',
  presetAmount: 2000,
  customAmount: '',
};

function sanitizeDraft(input: Partial<VoucherDraft> | null, defaultPreset: number): VoucherDraft {
  const d = { ...DEFAULT_DRAFT, presetAmount: defaultPreset, ...(input ?? {}) };
  return {
    type: d.type === 'physical' ? 'physical' : 'digital',
    design: (['classic', 'christmas', 'birthday'] as const).includes(d.design) ? d.design : 'classic',
    amountMode: d.amountMode === 'custom' ? 'custom' : 'preset',
    presetAmount: Number.isFinite(d.presetAmount) && d.presetAmount > 0 ? d.presetAmount : defaultPreset,
    customAmount: (() => {
      const digits = String(d.customAmount ?? '')
        .replace(/\D/g, '')
        .slice(0, String(MAX_AMOUNT).length);
      if (!digits) return '';
      const value = Number(digits);
      if (!Number.isFinite(value)) return '';
      return value > MAX_AMOUNT ? String(MAX_AMOUNT) : digits;
    })(),
  };
}

export type GiftStudioContextValue = {
  draft: VoucherDraft;
  update: (patch: Partial<VoucherDraft>) => void;
  resetDraft: () => void;
  amount: number | null;
  displayAmount: number;
  amountError: string | null;
};

const GiftStudioContext = createContext<GiftStudioContextValue | null>(null);

export function GiftStudioProvider({ children }: { children: ReactNode }) {
  const { product, presetAmountsCzk, defaultPresetCzk, canDigital, canPhysical } =
    useGiftStudioProduct();

  const [draft, setDraft] = useState<VoucherDraft>(() => sanitizeDraft(null, defaultPresetCzk));

  useEffect(() => {
    if (!product) return;
    setDraft((d) => {
      let type = d.type;
      if (type === 'digital' && !canDigital) type = 'physical';
      if (type === 'physical' && !canPhysical) type = 'digital';
      const presetAmount = presetAmountsCzk.includes(d.presetAmount) ? d.presetAmount : defaultPresetCzk;
      const next = sanitizeDraft({ ...d, type, presetAmount }, defaultPresetCzk);
      if (next.type === d.type && next.presetAmount === d.presetAmount) return d;
      return next;
    });
  }, [product, presetAmountsCzk, defaultPresetCzk, canDigital, canPhysical]);

  const update = useCallback((patch: Partial<VoucherDraft>) => {
    setDraft((d) => sanitizeDraft({ ...d, ...patch }, defaultPresetCzk));
  }, [defaultPresetCzk]);

  const resetDraft = useCallback(() => {
    setDraft(
      sanitizeDraft(
        {
          ...DEFAULT_DRAFT,
          presetAmount: defaultPresetCzk,
          type: canDigital ? 'digital' : 'physical',
        },
        defaultPresetCzk
      )
    );
  }, [defaultPresetCzk, canDigital]);

  const amountError = giftStudioValidateCustomAmountCzk(draft.customAmount, product);
  const amount =
    draft.customAmount.trim() === '' || amountError ? null : Number(draft.customAmount);
  const typedPreview = Number(draft.customAmount);
  const displayAmount =
    amount ??
    (Number.isFinite(typedPreview) && typedPreview > 0 ? typedPreview : defaultPresetCzk);

  const value = useMemo<GiftStudioContextValue>(
    () => ({
      draft,
      update,
      resetDraft,
      amount,
      displayAmount,
      amountError,
    }),
    [draft, update, resetDraft, amount, displayAmount, amountError]
  );

  return <GiftStudioContext.Provider value={value}>{children}</GiftStudioContext.Provider>;
}

export function useGiftStudio() {
  const ctx = useContext(GiftStudioContext);
  if (!ctx) {
    throw new Error('useGiftStudio musí být uvnitř GiftStudioProvider');
  }
  return ctx;
}
