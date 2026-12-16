import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Pressable, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getBranches, type Branch } from '@/api/branches';
import { useAuth } from '@/contexts/AuthContext';
import useThemeColors from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import AppButton from '@/components/AppButton';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import BranchAddress from '@/components/shared/BranchAddress';
import ThemedScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import VideoPlayer from '@/components/VideoPlayer';
import Section from '@/components/layout/Section';
import { KUDY_K_NAM_VIDEOS } from '@/constants/kudy-k-nam-videos';
import { resolveInternalBranchIdFromCrmUuid } from '@/constants/crmBranchIds';
import SiteLoadingState from '@/components/SiteLoadingState';
import { resolveKudyKNamVideoUrl } from '@/utils/branchDetailVideoHelpers';

function kudyStaticVideoSourceUri(
  source: (typeof KUDY_K_NAM_VIDEOS)[number]['source']
): string | null {
  if (source != null && typeof source === 'object' && 'uri' in source) {
    const uri = source.uri?.trim();
    return uri || null;
  }
  return null;
}

function getKudyVideoUrl(branch: Branch): string | null {
  const internalId = resolveInternalBranchIdFromCrmUuid(branch.id);
  const kudyRow = internalId
    ? KUDY_K_NAM_VIDEOS.find((v) => v.id === internalId)
    : KUDY_K_NAM_VIDEOS.find((v) => v.title === branch.name);
  const staticUri = kudyStaticVideoSourceUri(kudyRow?.source ?? null);
  return resolveKudyKNamVideoUrl(internalId, branch, staticUri);
}

const KudyKNamDetail = () => {
  const insets = useSafeAreaInsets();
  const { t, locale } = useTranslation();
  const colors = useThemeColors();
  const { apiToken } = useAuth();
  const { id: branchId } = useLocalSearchParams<{ id?: string }>();
  const [branch, setBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);
  const videoViewRef = useRef<VideoView>(null);
  const expoPlayerRef = useRef<ReturnType<typeof useVideoPlayer> | null>(null);
  const bindKudyPlayer = useCallback((player: ReturnType<typeof useVideoPlayer>) => {
    expoPlayerRef.current = player;
  }, []);

  useEffect(() => {
    if (!apiToken || !branchId) {
      setBranch(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getBranches(apiToken)
      .then((list) => {
        const found = list.find((b) => b.id === branchId) ?? null;
        setBranch(found);
      })
      .catch(() => setBranch(null))
      .finally(() => setLoading(false));
  }, [apiToken, branchId]);

  const internalBranchId = branch ? resolveInternalBranchIdFromCrmUuid(branch.id) : undefined;
  const kudyItem = branch
    ? (internalBranchId
        ? KUDY_K_NAM_VIDEOS.find((v) => v.id === internalBranchId)
        : KUDY_K_NAM_VIDEOS.find((v) => v.title === branch.name)) ?? null
    : null;
  const title = branch ? `${t('howToGetToUs')} – ${branch.name}` : t('howToGetToUs');
  const videoUrl = branch ? getKudyVideoUrl(branch) : null;

  const handleShowFullscreenVideo = async () => {
    try {
      if (expoPlayerRef.current) {
        expoPlayerRef.current.muted = false;
      }
      await videoViewRef.current?.enterFullscreen();
      expoPlayerRef.current?.play();
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <>
        <StatusBar style="dark" />
        <Header title={t('howToGetToUs')} showBackButton />
        <View className="flex-1 bg-light-primary dark:bg-dark-primary">
          <SiteLoadingState layout="page" />
        </View>
      </>
    );
  }

  if (!branch) {
    return (
      <>
        <StatusBar style="dark" />
        <Header title={t('howToGetToUs')} showBackButton />
        <View className="flex-1 items-center justify-center bg-light-primary p-global dark:bg-dark-primary">
          <ThemedText className="text-light-subtext dark:text-dark-subtext">
            {t('kudyBranchNotFound')}
          </ThemedText>
        </View>
      </>
    );
  }

  const hasVideo = videoUrl != null;
  const item = kudyItem;

  return (
    <>
      <StatusBar style={hasVideo ? 'light' : 'dark'} translucent={hasVideo} />
      <Header
        variant={hasVideo ? 'transparent' : 'default'}
        title={hasVideo ? '' : title}
        showBackButton
      />
      <ThemedScroller className="bg-light-primary px-0 dark:bg-dark-primary">
        {hasVideo && videoUrl && (
          <View className="bg-black" style={{ height: 500 }}>
            <VideoPlayer
              key={videoUrl}
              uri={videoUrl}
              style={{ width: '100%', height: 500 }}
              contentFit="cover"
              nativeControls={false}
              shouldPlay
              isLooping
              isMuted
              fullscreenEnabled
              videoViewRef={videoViewRef}
              onPlayerBind={bindKudyPlayer}
              resumeOnFocus
            />
          </View>
        )}

        <View
          style={{ borderTopLeftRadius: 30, borderTopRightRadius: 30 }}
          className={`bg-light-primary p-global dark:bg-dark-primary ${hasVideo ? '-mt-[30px]' : ''}`}>
          <ThemedText className="text-center text-3xl font-semibold">{title}</ThemedText>

          <Section title={t('kudyTransportParking')} titleSize="lg" className="mb-6 mt-8">
            <ThemedText className="mb-4 text-base text-light-subtext dark:text-dark-subtext">
              {locale === 'cs' && item?.descriptionCs
                ? item.descriptionCs
                : (item?.description ?? branch.address ?? '—')}
            </ThemedText>
            {item?.mapsUrl ? (
              <Pressable
                onPress={() => Linking.openURL(item.mapsUrl!)}
                className="mb-3 flex-row items-center rounded-xl bg-light-surface px-4 py-3 active:opacity-80 dark:bg-dark-secondary">
                <Icon name="MapPin" size={22} color={colors.highlight} className="mr-3" />
                <ThemedText className="text-base font-medium">{t('kudyOpenGoogleMaps')}</ThemedText>
              </Pressable>
            ) : null}
            {item?.wazeUrl ? (
              <Pressable
                onPress={() => Linking.openURL(item.wazeUrl!)}
                className="mb-3 flex-row items-center rounded-xl bg-light-surface px-4 py-3 active:opacity-80 dark:bg-dark-secondary">
                <Icon name="Car" size={22} color={colors.highlight} className="mr-3" />
                <ThemedText className="text-base font-medium">{t('kudyOpenWaze')}</ThemedText>
              </Pressable>
            ) : null}
            {item?.uberUrl ? (
              <Pressable
                onPress={() => Linking.openURL(item.uberUrl!)}
                className="flex-row items-center rounded-xl bg-light-surface px-4 py-3 active:opacity-80 dark:bg-dark-secondary">
                <Icon name="Car" size={22} color={colors.highlight} className="mr-3" />
                <ThemedText className="text-base font-medium">{t('kudyRideUber')}</ThemedText>
              </Pressable>
            ) : null}
            <BranchAddress address={branch?.address} className="mt-4" />
          </Section>
        </View>
      </ThemedScroller>

      <View
        style={{ paddingBottom: insets.bottom }}
        className="flex-row items-center justify-start border-t border-neutral-200 bg-light-primary px-global pb-2 pt-4 dark:border-dark-secondary dark:bg-dark-primary">
        <View>
          <ThemedText className="text-xl font-bold">{branch.name}</ThemedText>
          <ThemedText className="text-xs opacity-60">{t('kudyHowToGetToUs')}</ThemedText>
        </View>
        {hasVideo && (
          <View className="ml-auto flex-row items-center">
            <AppButton
              title={t('kudyShowVideo')}
              iconStart="Play"
              variant="default"
              className="ml-6 px-6"
              textClassName="text-white"
              size="md"
              onPress={handleShowFullscreenVideo}
              rounded="lg"
            />
          </View>
        )}
      </View>
    </>
  );
};

export default KudyKNamDetail;