import { Redirect } from 'expo-router';

/** Legacy URL — checkout a studia jsou mimo home chrome. */
export default function GiftStudioLegacyRedirect() {
  return <Redirect href="/screens/gift-studio" />;
}