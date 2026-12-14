import { Redirect, useLocalSearchParams } from 'expo-router';

/** Link de compartilhar (`/p/{id}`, COMUNIDADE-BACKEND §1): abre o post na Comunidade. */
export default function SharedPostRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={`/community/post/${id}`} />;
}
