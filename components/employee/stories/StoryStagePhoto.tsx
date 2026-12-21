import { Image } from 'expo-image';
import React from 'react';

type Props = {
  uri: string;
  width: number;
  height: number;
};

export default function StoryStagePhoto({ uri, width, height }: Props) {
  return (
    <Image source={{ uri }} style={{ width, height }} contentFit="cover" />
  );
}