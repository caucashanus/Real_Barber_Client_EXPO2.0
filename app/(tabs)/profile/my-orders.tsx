import { Redirect } from 'expo-router';

/** Legacy route — přesměrování na záložku Nákupy. */
export default function ProfileMyOrdersRedirect() {
  return <Redirect href="/purchases" />;
}