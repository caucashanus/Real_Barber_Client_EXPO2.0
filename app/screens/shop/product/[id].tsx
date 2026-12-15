import { Redirect, useLocalSearchParams } from 'expo-router';

/** Legacy stack cesta → home tab PDP (stejný chrome jako detail holiče). */
export default function ShopProductStackScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const productId = typeof id === 'string' ? id.trim() : '';
  if (!productId) {
    return <Redirect href="/eshop" />;
  }
  return (
    <Redirect
      href={{
        pathname: '/shop-product',
        params: { id: productId },
      }}
    />
  );
}