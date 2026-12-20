import { View } from 'react-native';

import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily } from './tokens';

/** Espaço entre as barras e o nome na marca. */
export const BRAND_GAP = 12;

/** As três barras 8 × 22 inclinadas ±26° da marca INOVEO. */
export function BrandBars() {
  const { c } = useDS();
  const bar = (color: string, skew: string) => (
    <View style={{ width: 8, height: 22, borderRadius: 2, backgroundColor: color, transform: [{ skewX: skew }] }} />
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 1, height: 22, paddingLeft: 4 }}>
      {bar(c.brand.primary, '-26deg')}
      {bar(c.brand.secondary, '26deg')}
      {bar(c.brand.primary, '-26deg')}
    </View>
  );
}

/** O nome INOVEO, 17·600 espaçado. */
export function BrandWordmark() {
  return <DSText style={{ fontFamily: fontFamily[600], fontSize: 17, letterSpacing: 17 * 0.26 }}>INOVEO</DSText>;
}

/** Marca INOVEO do cabeçalho (protótipo): as barras e o nome lado a lado. A abertura (`BrandIntro`) anima as mesmas peças. */
export function BrandMark() {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="INOVEO" style={{ flexDirection: 'row', alignItems: 'center', gap: BRAND_GAP }}>
      <BrandBars />
      <BrandWordmark />
    </View>
  );
}
