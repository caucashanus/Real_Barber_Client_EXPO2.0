import React, { useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import VideoPlayer from '@/components/VideoPlayer';

type LayoutProps =
  | { width: number; height: number; aspectRatio?: undefined }
  | { width: number; aspectRatio: number; height?: undefined };

type Props = LayoutProps & {
  /** Jako `BarberHeroCarousel` (2.3.7) — player zůstane, přehrávání jen když true. */
  active: boolean;
  uri: string;
};

function frameStyleFromLayout(layout: LayoutProps): ViewStyle {
  if ('height' in layout && layout.height != null) {
    return { width: layout.width, height: layout.height, backgroundColor: '#000' };
  }
  return { width: layout.width, aspectRatio: layout.aspectRatio, backgroundColor: '#000' };
}

/**
 * Stejný `VideoPlayer` jako ukázka práce + karusel holiče v 2.3.7 (`shouldPlay={active}`).
 */
export default function CarouselAutoplayVideoSlide({
  active,
  uri,
  width,
  height,
  aspectRatio,
}: Props) {
  const style = useMemo(
    () =>
      height != null
        ? frameStyleFromLayout({ width, height })
        : frameStyleFromLayout({ width, aspectRatio: aspectRatio! }),
    [width, height, aspectRatio]
  );

  return (
    <VideoPlayer
      uri={uri}
      style={style}
      contentFit="cover"
      nativeControls={false}
      shouldPlay={active}
      isMuted={true}
      isLooping
    />
  );
}