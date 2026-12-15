import { Link } from 'expo-router';
import { Ref, ScrollView, View, ViewStyle } from 'react-native';

import ThemedText from './ThemedText';

// Define prop types
interface CardScrollerProps {
  title?: string;
  img?: string;
  allUrl?: string;
  children: React.ReactNode;
  enableSnapping?: boolean;
  snapInterval?: number;
  className?: string;
  style?: ViewStyle;
  space?: number;
  snapToAlignment?: 'start' | 'center' | 'end';
  nestedScrollEnabled?: boolean;
  contentContainerStyle?: ViewStyle;
  scrollRef?: Ref<ScrollView>;
  /** Výchozí `-mx-global px-global`. Gift studio používá jen `-mx-global` + vlastní inset v contentu. */
  scrollClassName?: string;
  showTrailingSpacer?: boolean;
}

export const CardScroller = ({
  title,
  img,
  allUrl,
  children,
  enableSnapping = false,
  snapInterval = 0,
  className,
  style,
  space = 10,
  snapToAlignment = 'center',
  nestedScrollEnabled,
  contentContainerStyle,
  scrollRef,
  scrollClassName = '-mx-global px-global',
  showTrailingSpacer = true,
}: CardScrollerProps) => {
  return (
    <View
      className={`flex w-full flex-col  ${title ? 'pt-global' : 'pt-0'} ${className}`}
      style={style}>
      <View
        className={`flex w-full flex-row items-center justify-between ${title ? 'mb-2' : 'mb-0'}`}>
        {title && <ThemedText className="text-base font-bold dark:text-white">{title}</ThemedText>}
        {allUrl && (
          <View className="flex flex-col">
            <Link href={allUrl} className="dark:text-white">
              See all
            </Link>
            <View className="mt-[1px] h-px w-full bg-black dark:bg-white" />
          </View>
        )}
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToAlignment={snapToAlignment}
        decelerationRate={enableSnapping ? 0.85 : 'normal'}
        snapToInterval={enableSnapping ? snapInterval : undefined}
        nestedScrollEnabled={nestedScrollEnabled}
        className={scrollClassName}
        contentContainerStyle={[{ columnGap: space, alignItems: 'flex-start' }, contentContainerStyle]}
        style={style}>
        {children}
        {showTrailingSpacer ? <View className="h-px w-4" /> : null}
      </ScrollView>
    </View>
  );
};
