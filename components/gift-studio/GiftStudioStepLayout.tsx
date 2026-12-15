import React, { type ReactNode } from 'react';
import { View } from 'react-native';

import ThemedText from '@/components/ThemedText';

/** Mezery v hlavičce — `className gap-*` v NativeWind na RN často nefunguje. */
const HEADER_ROW_GAP = 8;
const DEFAULT_SECTION_GAP = 24;

function VerticalSpacer({ height }: { height: number }) {
  if (height <= 0) return null;
  return <View style={{ height, width: '100%' }} />;
}

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Stejný sloupec jako titulek (např. input hned pod podtitulkem). */
  headerAddon?: ReactNode;
  /** px mezi podtitulkem a `headerAddon` (výchozí stejné jako řádky v hlavičce). */
  headerAddonLeadGap?: number;
  /** px mezi hlavičkou a obsahem kroku (karta, volby…). */
  sectionLeadGap?: number;
  children: ReactNode;
};

export default function GiftStudioStepLayout({
  eyebrow,
  title,
  subtitle,
  headerAddon,
  headerAddonLeadGap,
  sectionLeadGap = DEFAULT_SECTION_GAP,
  children,
}: Props) {
  const addonGap =
    headerAddon != null
      ? headerAddonLeadGap ?? (subtitle ? HEADER_ROW_GAP : 0)
      : 0;

  return (
    <View style={{ width: '100%' }}>
      <View style={{ width: '100%' }}>
        {eyebrow ? (
          <ThemedText className="text-sm font-medium text-light-subtext dark:text-dark-subtext">
            {eyebrow}
          </ThemedText>
        ) : null}
        {eyebrow ? <VerticalSpacer height={HEADER_ROW_GAP} /> : null}
        <ThemedText className="text-2xl font-semibold">{title}</ThemedText>
        <VerticalSpacer height={HEADER_ROW_GAP} />
        {subtitle ? (
          <ThemedText className="text-base text-light-subtext dark:text-dark-subtext">
            {subtitle}
          </ThemedText>
        ) : null}
        {subtitle && headerAddon ? <VerticalSpacer height={addonGap} /> : null}
        {headerAddon}
      </View>

      <VerticalSpacer height={sectionLeadGap} />
      {children}
    </View>
  );
}