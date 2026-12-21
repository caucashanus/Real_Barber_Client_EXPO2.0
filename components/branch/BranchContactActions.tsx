import React from 'react';
import { Linking, View } from 'react-native';

import ReserveButton from '@/components/ReserveButton';
import InvertedFlowButton from '@/components/shared/InvertedFlowButton';
import BranchChannelIconButton from '@/components/branch/BranchChannelIconButton';
import Icon from '@/components/Icon';
import type { TranslationKey } from '@/locales';
import { buildProfileContactMessageLinks } from '@/utils/branchContactMessageLinks';

interface BranchContactActionsProps {
  contactName: string;
  bookingHref: string;
  availabilityMessageKey?: TranslationKey;
  /** Profil holiče — invertované CTA (ne accent Rezervovat), bez SMS/WA/TG. */
  reserveInverted?: boolean;
  t: (key: TranslationKey) => string;
}

export default function BranchContactActions({
  contactName,
  bookingHref,
  availabilityMessageKey = 'branchAvailabilityMessage',
  reserveInverted = false,
  t,
}: BranchContactActionsProps) {
  const links = reserveInverted
    ? null
    : buildProfileContactMessageLinks(contactName, t, availabilityMessageKey);

  const openLink = (url: string) => {
    void Linking.openURL(url).catch(() => {});
  };

  return (
    <View className={`flex-row items-center${reserveInverted ? '' : ' mb-global'}`}>
      {reserveInverted ? (
        <InvertedFlowButton
          title={t('commonReserve')}
          className="min-w-0 flex-1"
          href={bookingHref}
        />
      ) : (
        <ReserveButton
          title={t('commonReserve')}
          rounded="lg"
          className="min-w-0 flex-1"
          textClassName="font-semibold"
          href={bookingHref}
        />
      )}
      {links ? (
        <>
          <View className="ml-2">
            <BranchChannelIconButton
              label={t('branchContactSmsAria')}
              bgClassName="bg-[#FFD60A]"
              onPress={() => openLink(links.sms)}>
              <Icon name="MessageCircle" size={14} color="#1a1a1a" />
            </BranchChannelIconButton>
          </View>
          <View className="ml-2">
            <BranchChannelIconButton
              label={t('branchContactWhatsAppAria')}
              bgClassName="bg-[#25D366]"
              onPress={() => openLink(links.whatsApp)}>
              <Icon name="MessageCircle" size={14} color="#FFFFFF" />
            </BranchChannelIconButton>
          </View>
          <View className="ml-2">
            <BranchChannelIconButton
              label={t('branchContactTelegramAria')}
              bgClassName="bg-[#0088cc]"
              onPress={() => openLink(links.telegram)}>
              <Icon name="Send" size={14} color="#FFFFFF" />
            </BranchChannelIconButton>
          </View>
        </>
      ) : null}
    </View>
  );
}