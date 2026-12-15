import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';

import Avatar from '@/components/Avatar';
import useThemeColors from '@/contexts/ThemeColors';

const MARKER_SIZE = 48;
const RING_WIDTH = 3;
const AVATAR_SIZE = MARKER_SIZE - RING_WIDTH * 2;

type Props = {
  coordinate: { latitude: number; longitude: number };
  avatarUrl?: string | null;
  name?: string;
};

export default function MapUserAvatarMarker({ coordinate, avatarUrl, name }: Props) {
  const colors = useThemeColors();
  const [tracksViewChanges, setTracksViewChanges] = useState(Platform.OS === 'android');

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const t = setTimeout(() => setTracksViewChanges(false), 1200);
    return () => clearTimeout(t);
  }, [avatarUrl]);

  return (
    <Marker
      coordinate={coordinate}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracksViewChanges}
      accessibilityLabel={name}>
      <View
        style={[
          styles.ring,
          { width: MARKER_SIZE, height: MARKER_SIZE, borderRadius: MARKER_SIZE / 2, borderColor: colors.highlight },
        ]}>
        <Avatar
          size="sm"
          src={avatarUrl?.trim() || undefined}
          name={name}
          fallbackIcon="CircleUserRound"
          border
          className="bg-light-primary dark:bg-dark-primary"
          style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
        />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: RING_WIDTH,
    backgroundColor: 'white',
  },
});