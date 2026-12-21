import React, { useMemo } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';

type Props = {
  svgXml: string;
  width: number;
  height: number;
};

function voucherSvgHtml(svgMarkup: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; }
  svg { display: block; width: 100%; height: 100%; }
</style>
</head>
<body>${svgMarkup}</body>
</html>`;
}

/** SVG z WebView — CSS/SMIL animace ze souboru bez RN přepisů. */
export default function GiftStudioVoucherSvgView({ svgXml, width, height }: Props) {
  const html = useMemo(() => voucherSvgHtml(svgXml), [svgXml]);

  if (width <= 0 || height <= 0) {
    return null;
  }

  return (
    <View
      style={{ width, height, overflow: 'hidden', backgroundColor: 'transparent' }}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <WebView
        source={{ html }}
        style={{ width, height, backgroundColor: 'transparent' }}
        containerStyle={Platform.OS === 'ios' ? { backgroundColor: 'transparent' } : undefined}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        androidLayerType="hardware"
        originWhitelist={['*']}
        pointerEvents="none"
        setBuiltInZoomControls={false}
        setDisplayZoomControls={false}
      />
    </View>
  );
}