// app/(tabs)/(home)/_layout.tsx
import { Stack } from 'expo-router';
import { useRef, createContext } from 'react';
import { View, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeTabs from '@/components/HomeTabs';
import { HomeStoryRingsHost } from '@/contexts/HomeStoryRingsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import useThemeColors from '@/contexts/ThemeColors';

// Create a context to share the scrollY value
export const ScrollContext = createContext<Animated.Value>(new Animated.Value(0));

export default function HomeLayout() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { locale } = useLanguage();
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <ScrollContext.Provider value={scrollY}>
      <HomeStoryRingsHost locale={locale}>
        <View
          className="flex-1 bg-light-primary dark:bg-dark-primary"
          style={{ paddingTop: insets.top }}>
          <HomeTabs scrollY={scrollY} />
          <View className="flex-1">
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'none',
                backgroundColor: colors.bg,
                contentStyle: { backgroundColor: colors.bg },
              }}
            />
          </View>
        </View>
      </HomeStoryRingsHost>
    </ScrollContext.Provider>
  );
}
