import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { requestClientOtp } from '@/api/auth';
import useThemeColors from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/Button';
import Header from '@/components/Header';
import ThemedText from '@/components/ThemedText';
import PhoneInput from '@/components/forms/PhoneInput';
import AuthScreenLayout from '@/components/layout/AuthScreenLayout';
import { beginLoginOtpMonitorSession } from '@/lib/auth/loginOtpMonitor';
import { matchLoginOtpApiErrorKey } from '@/utils/loginOtpApiError';
import { buildFullPhone, validatePhoneDigits } from '@/utils/phone';

export default function LoginScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [countryCode, setCountryCode] = useState('+420');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isLoading, setLoading] = useState(false);

  const handleContinue = async () => {
    setApiError('');
    const validation = validatePhoneDigits(phone, { countryCode });
    if (!validation.valid) {
      setPhoneError(t(validation.errorKey!));
      return;
    }
    setPhoneError('');

    setLoading(true);
    try {
      const fullPhone = buildFullPhone(countryCode, phone);
      const data = await requestClientOtp(fullPhone);

      if (!data.challengeSent) {
        setApiError(t('loginOtpChallengeNotSent'));
        return;
      }
      const expiresIn = data.expiresInSeconds ?? 600;
      const monitorSessionId = beginLoginOtpMonitorSession();
      router.push({
        pathname: '/screens/login-otp',
        params: {
          phone: fullPhone,
          displayName: data.exists ? (data.displayName ?? '') : '',
          expiresIn: String(expiresIn),
          requiresRegistration: data.exists ? '0' : '1',
          monitorSessionId,
        },
      });
    } catch (e) {
      if (e instanceof Error) {
        const key = matchLoginOtpApiErrorKey(e.message);
        setApiError(key ? t(key) : e.message.trim() || t('loginOtpRequestFailed'));
      } else {
        setApiError(t('loginOtpRequestFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header
        rightComponents={[
          <View
            key="password-login-badge"
            className="rounded-full border border-black px-3 py-1.5 dark:border-white">
            <ThemedText
              className="text-xs font-medium"
              onPress={() => router.push('/screens/login-password')}>
              {t('welcomePasswordLoginBadge')}
            </ThemedText>
          </View>,
        ]}
      />
      <AuthScreenLayout bottomImage={require('@/assets/img/loginrb.png')}>
        <View className="mt-8">
          <ThemedText className="mb-1 text-3xl font-bold">{t('loginWelcomeBack')}</ThemedText>
          <ThemedText className="mb-6 text-light-subtext dark:text-dark-subtext">
            {t('loginPhoneStepSubtitle')}
          </ThemedText>

          <PhoneInput
            label={t('signupPhoneLabel')}
            countryCode={countryCode}
            onCountryCodeChange={setCountryCode}
            phone={phone}
            onPhoneChange={setPhone}
            error={phoneError}
            onValidate={(result) => {
              if (result.valid) setPhoneError('');
              else if (result.errorKey) setPhoneError(t(result.errorKey));
            }}
          />

          {apiError ? (
            <ThemedText className="mb-4 text-sm text-red-500 dark:text-red-400">
              {apiError}
            </ThemedText>
          ) : null}

          <Button
            title={t('loginContinue')}
            onPress={() => {
              handleContinue().catch(() => {});
            }}
            loading={isLoading}
            variant="ghost"
            size="medium"
            className="mb-6 w-full py-4"
            style={{ backgroundColor: colors.text, minHeight: 44 }}
            textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
          />
        </View>
      </AuthScreenLayout>
    </>
  );
}
