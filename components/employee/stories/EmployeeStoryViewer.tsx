import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  PanResponder,
  Platform,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { postStoryLike } from '@/api/storyLike';
import { CrmHttpError } from '@/api/http';
import StoryLikeButton from '@/components/employee/stories/StoryLikeButton';
import StoryMediaStage from '@/components/employee/stories/StoryMediaStage';
import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import type { Locale } from '@/contexts/LanguageContext';
import { storyViewerControlTouchProps } from '@/lib/stories/storyViewerControlTouch';
import { STORY_DURATION_MS, STORY_SWIPE_THRESHOLD_PX } from '@/lib/stories/storyViewerTiming';
import type { TranslationKey } from '@/locales';
import type { EmployeeStoryViewerItem, StoryLikeUiState } from '@/utils/employeeStories';
import { formatStoryRelativeTime } from '@/utils/formatStoryRelativeTime';

export type EmployeeStoryViewerAuthor = {
  employeeId: string;
  name: string;
  avatarUrl: string | null;
  profileHref?: string | null;
};

export type EmployeeStoryHighlightHeader = {
  coverUrl: string;
  title: string;
};

type Props = {
  visible: boolean;
  stories: EmployeeStoryViewerItem[];
  storyIndex: number;
  locale: Locale;
  author: EmployeeStoryViewerAuthor | null;
  highlightHeader?: EmployeeStoryHighlightHeader | null;
  awaitingChain?: boolean;
  /** Modal skrytý (např. detail nad ním), session a progress zůstávají. */
  obscured?: boolean;
  onClose: () => void;
  onStoryIndexChange: (index: number) => void;
  onOpenAuthorProfile?: () => void;
  /** Homepage chain — po poslední story nezavírá, čeká na dalšího autora. */
  onStoriesExhausted?: () => void;
  onStoryLikeUpdate?: (storyId: string, update: StoryLikeUiState) => void;
  t: (key: TranslationKey) => string;
};

function authorInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function StoryProgressActiveFill({ progress }: { progress: SharedValue<number> }) {
  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.min(1, Math.max(0, progress.value)) * 100}%`,
  }));

  return <Animated.View className="h-full bg-white" style={fillStyle} />;
}

function StoryProgressSegments({
  count,
  activeIndex,
  activeProgress,
}: {
  count: number;
  activeIndex: number;
  activeProgress: SharedValue<number>;
}) {
  return (
    <View className="flex-row gap-1">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
          {i < activeIndex ? <View className="h-full w-full bg-white" /> : null}
          {i === activeIndex ? <StoryProgressActiveFill progress={activeProgress} /> : null}
        </View>
      ))}
    </View>
  );
}

export default function EmployeeStoryViewer({
  visible,
  stories,
  storyIndex,
  locale,
  author,
  highlightHeader,
  awaitingChain = false,
  obscured = false,
  onClose,
  onStoryIndexChange,
  onStoriesExhausted,
  onOpenAuthorProfile,
  onStoryLikeUpdate,
  t,
}: Props) {
  const insets = useSafeAreaInsets();
  const { apiToken } = useAuth();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [paused, setPaused] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [likeErrorVisible, setLikeErrorVisible] = useState(false);
  const activeProgress = useSharedValue(0);
  const storyTimingRef = useRef({
    storyId: '',
    accumulatedMs: 0,
  });
  const exhaustedFiredRef = useRef(false);
  const pauseGuardRef = useRef(true);
  const suppressHoldPauseRef = useRef(false);

  const story = stories[storyIndex];
  const isFirst = storyIndex <= 0;
  const isLast = storyIndex >= stories.length - 1;

  const freezeStoryProgress = useCallback(() => {
    cancelAnimation(activeProgress);
    storyTimingRef.current.accumulatedMs = activeProgress.value * STORY_DURATION_MS;
  }, [activeProgress]);

  const resetStoryTiming = useCallback(
    (storyId: string) => {
      cancelAnimation(activeProgress);
      storyTimingRef.current = { storyId, accumulatedMs: 0 };
      activeProgress.value = 0;
    },
    [activeProgress]
  );

  const finishOrAdvance = useCallback(() => {
    if (storyIndex < stories.length - 1) {
      onStoryIndexChange(storyIndex + 1);
      return;
    }
    if (onStoriesExhausted) {
      if (!exhaustedFiredRef.current) {
        exhaustedFiredRef.current = true;
        onStoriesExhausted();
      }
      return;
    }
    onClose();
  }, [onClose, onStoriesExhausted, onStoryIndexChange, stories.length, storyIndex]);

  const onActiveStoryProgressComplete = useCallback(() => {
    storyTimingRef.current.accumulatedMs = STORY_DURATION_MS;
    finishOrAdvance();
  }, [finishOrAdvance]);

  const startProgressAnimation = useCallback(() => {
    cancelAnimation(activeProgress);
    const remainingMs = Math.max(0, STORY_DURATION_MS - storyTimingRef.current.accumulatedMs);
    const from = storyTimingRef.current.accumulatedMs / STORY_DURATION_MS;
    activeProgress.value = from;
    if (remainingMs <= 0) {
      activeProgress.value = 1;
      onActiveStoryProgressComplete();
      return;
    }
    activeProgress.value = withTiming(
      1,
      { duration: remainingMs, easing: Easing.linear },
      (finished) => {
        if (finished) {
          runOnJS(onActiveStoryProgressComplete)();
        }
      }
    );
  }, [activeProgress, onActiveStoryProgressComplete]);

  const goNext = useCallback(() => {
    finishOrAdvance();
  }, [finishOrAdvance]);

  const goPrev = useCallback(() => {
    if (storyIndex > 0) onStoryIndexChange(storyIndex - 1);
  }, [onStoryIndexChange, storyIndex]);

  const showModal = visible && !obscured;
  const timerPaused = paused || awaitingChain || !visible || obscured;
  const storyId = story?.id ?? '';

  const armPauseGuard = useCallback(() => {
    pauseGuardRef.current = true;
    return setTimeout(() => {
      pauseGuardRef.current = false;
    }, 400);
  }, []);

  const storyControlTouchProps = useMemo(
    () => storyViewerControlTouchProps(suppressHoldPauseRef),
    []
  );

  useEffect(() => {
    if (!storyId) return;
    resetStoryTiming(storyId);
    setPaused(false);
    setAudioMuted(false);
    exhaustedFiredRef.current = false;
    const unlock = armPauseGuard();
    return () => clearTimeout(unlock);
  }, [armPauseGuard, resetStoryTiming, storyId]);

  useEffect(() => {
    if (!visible) {
      freezeStoryProgress();
      if (storyId) {
        storyTimingRef.current = { storyId, accumulatedMs: 0 };
      }
      activeProgress.value = 0;
      setPaused(false);
      setAudioMuted(false);
      exhaustedFiredRef.current = false;
    }
  }, [activeProgress, freezeStoryProgress, storyId, visible]);

  useEffect(() => {
    if (!visible || !storyId) {
      freezeStoryProgress();
      return;
    }
    if (timerPaused) {
      freezeStoryProgress();
      return;
    }
    exhaustedFiredRef.current = false;
    startProgressAnimation();
    return () => {
      freezeStoryProgress();
    };
  }, [
    activeProgress,
    freezeStoryProgress,
    startProgressAnimation,
    storyId,
    timerPaused,
    visible,
  ]);

  useEffect(() => {
    if (!visible) return;
    const unlock = armPauseGuard();
    return () => clearTimeout(unlock);
  }, [armPauseGuard, visible]);

  useEffect(() => {
    if (!awaitingChain) {
      exhaustedFiredRef.current = false;
    }
  }, [awaitingChain]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12,
        onPanResponderRelease: (_, g) => {
          if (g.dx <= -STORY_SWIPE_THRESHOLD_PX) goNext();
          else if (g.dx >= STORY_SWIPE_THRESHOLD_PX) goPrev();
        },
      }),
    [goNext, goPrev]
  );

  const openAuthorProfile = useCallback(() => {
    const href = author?.profileHref;
    if (!href) return;
    onOpenAuthorProfile?.();
    router.push(href as never);
  }, [author?.profileHref, onOpenAuthorProfile]);

  const beginHoldPause = useCallback(() => {
    if (pauseGuardRef.current || suppressHoldPauseRef.current) return;
    setPaused(true);
  }, []);

  const endHoldPause = useCallback(() => {
    setPaused(false);
  }, []);

  /** Like běží „vedle“ story — nepausuje timer, nemění slide, progress jen debounce na srdci. */
  const handleStoryLikePress = useCallback(async () => {
    if (!apiToken || !story?.id || likeBusy) return;
    setLikeBusy(true);
    setLikeErrorVisible(false);
    try {
      const res = await postStoryLike(apiToken, story.id);
      onStoryLikeUpdate?.(story.id, {
        likedByMe: res.liked,
        likesCount: res.likesCount,
      });
    } catch (err) {
      if (err instanceof CrmHttpError && (err.status === 404 || err.status >= 500)) {
        setLikeErrorVisible(true);
      }
    } finally {
      setLikeBusy(false);
    }
  }, [apiToken, likeBusy, onStoryLikeUpdate, story?.id]);

  useEffect(() => {
    setLikeErrorVisible(false);
  }, [storyId]);

  if (!story) return null;

  const timeLabel =
    !highlightHeader && story.createdAt
      ? formatStoryRelativeTime(story.createdAt, locale)
      : '';

  const headerName = highlightHeader?.title ?? author?.name ?? '';
  const headerAvatarUri = highlightHeader?.coverUrl ?? author?.avatarUrl ?? null;
  const profilePressable = Boolean(author?.profileHref);

  const muteLabel = audioMuted ? t('storySoundUnmute') : t('storySoundMute');
  const controlsBottom = insets.bottom + (story.caption ? 56 : 20);
  const storyLikeBottom = controlsBottom - 50;

  return (
    <Modal
      visible={showModal}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
      statusBarTranslucent
      accessibilityViewIsModal>
      <View className="flex-1 bg-black">
        <View className="absolute inset-0" style={{ zIndex: 1 }}>
          <StoryMediaStage
            story={story}
            active={showModal}
            paused={paused}
            audioMuted={audioMuted}
            layoutWidth={windowWidth}
            layoutHeight={windowHeight}
          />
        </View>

        <LinearGradient
          colors={['rgba(0,0,0,0.38)', 'rgba(0,0,0,0.12)', 'transparent']}
          locations={[0, 0.55, 1]}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: '32%',
            zIndex: 40,
          }}
          pointerEvents="none"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.12)', 'rgba(0,0,0,0.4)']}
          locations={[0, 0.45, 1]}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: '32%',
            zIndex: 40,
          }}
          pointerEvents="none"
        />

        <View
          style={{
            paddingTop: insets.top,
            paddingLeft: 2,
            paddingRight: 4,
            zIndex: 50,
          }}
          className="absolute left-0 right-0 top-0 gap-1"
          pointerEvents="box-none">
          <StoryProgressSegments
            count={stories.length}
            activeIndex={storyIndex}
            activeProgress={activeProgress}
          />
          <View className="-mt-1.5 flex-row items-center gap-2">
            <Pressable
              onPress={profilePressable ? openAuthorProfile : undefined}
              disabled={!profilePressable}
              className="min-w-0 flex-1 flex-row items-center gap-2.5 active:opacity-80">
              {headerAvatarUri ? (
                <Image
                  source={{ uri: headerAvatarUri }}
                  style={{ width: 40, height: 40, borderRadius: 20 }}
                  contentFit="cover"
                />
              ) : (
                <View className="h-10 w-10 items-center justify-center rounded-full bg-white/20">
                  <ThemedText className="text-sm font-bold text-white">
                    {authorInitials(headerName)}
                  </ThemedText>
                </View>
              )}
              <View className="min-w-0 flex-1">
                <ThemedText className="text-base font-bold text-white" numberOfLines={1}>
                  {headerName}
                </ThemedText>
                {timeLabel ? (
                  <ThemedText className="text-xs text-white/70">{timeLabel}</ThemedText>
                ) : null}
              </View>
            </Pressable>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t('storyLightboxClose')}
              className="p-2 active:opacity-70"
              style={{ marginRight: 10, transform: [{ translateX: -6 }] }}>
              <Icon name="X" size={22} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <View
          className="absolute inset-0 z-30"
          onTouchStart={beginHoldPause}
          onTouchEnd={endHoldPause}
          onTouchCancel={endHoldPause}
          {...(Platform.OS === 'web'
            ? {
                onPointerDown: beginHoldPause,
                onPointerUp: endHoldPause,
                onPointerLeave: endHoldPause,
                onPointerCancel: endHoldPause,
              }
            : {})}
          {...panResponder.panHandlers}
        />

        <Pressable
          onPress={goPrev}
          disabled={isFirst}
          accessibilityRole="button"
          accessibilityLabel={t('storyLightboxPrevious')}
          className="absolute left-2 z-50 p-2 active:opacity-70"
          style={{ top: '50%', marginTop: -20, opacity: isFirst ? 0.3 : 1 }}>
          <Icon name="ChevronLeft" size={32} color="#FFFFFF" />
        </Pressable>
        <Pressable
          onPress={goNext}
          accessibilityRole="button"
          accessibilityLabel={t('storyLightboxNext')}
          className="absolute right-2 z-50 p-2 active:opacity-70"
          style={{ top: '50%', marginTop: -20, opacity: isLast && !onStoriesExhausted ? 0.3 : 1 }}>
          <Icon name="ChevronRight" size={32} color="#FFFFFF" />
        </Pressable>

        {apiToken ? (
          <View
            className="absolute right-4 z-50 items-end"
            style={{ bottom: storyLikeBottom }}
            {...storyControlTouchProps}>
            <StoryLikeButton
              likedByMe={story.likedByMe}
              likesCount={story.likesCount}
              disabled={likeBusy}
              onPress={() => void handleStoryLikePress()}
              accessibilityLabelLike={t('storyLike')}
              accessibilityLabelUnlike={t('storyUnlike')}
            />
            {likeErrorVisible ? (
              <ThemedText className="mt-1 max-w-[10rem] text-xs text-white/85">
                {t('storyLikeError')}
              </ThemedText>
            ) : null}
          </View>
        ) : null}

        {story.isVideo ? (
          <Pressable
            onPress={() => setAudioMuted((m) => !m)}
            {...storyControlTouchProps}
            accessibilityRole="button"
            accessibilityLabel={muteLabel}
            accessibilityState={{ selected: audioMuted }}
            className="absolute right-4 z-50 h-10 w-10 items-center justify-center rounded-full bg-black/50 active:opacity-80"
            style={{ bottom: controlsBottom }}>
            <Icon name={audioMuted ? 'VolumeX' : 'Volume2'} size={20} color="#FFFFFF" />
          </Pressable>
        ) : null}

        {story.caption ? (
          <View
            style={{ paddingBottom: insets.bottom + 12, zIndex: 50 }}
            className="absolute bottom-0 left-0 right-0 px-4">
            <ThemedText className="mx-auto max-w-[24rem] text-center text-sm text-white/85">
              {story.caption}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}