import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { BrandMark, DSScreen, DSText, IconButton, useDS, type IconName } from '@/ui/inoveo';
import { blade } from '@/ui/inoveo/tokens';

/**
 * Onde a marca fica na tela Entrar, a partir da área segura do topo: o respiro do `DSScreen` (6) mais a margem da marca
 * (40), e o padding lateral (24). A abertura do app (`BrandIntro`) leva a marca até aqui; mude os dois juntos.
 */
export const AUTH_BRAND_POSITION = { top: 6 + 40, left: 24 } as const;

/**
 * Moldura das telas de acesso (Instrumento): padding 24. Sem `onBack` (Entrar), a marca INOVEO no topo, três Lâminas
 * fantasmas à direita e o título grande em duas linhas (`titleLight` é a segunda, leve); com `onBack`, o botão redondo
 * de voltar (ou fechar) e o título de página.
 */
export function AuthLayout({
  title,
  titleLight,
  subtitle,
  onBack,
  backIcon = 'arrow-back',
  footer,
  children,
}: PropsWithChildren<{ title: string; titleLight?: string; subtitle?: string; onBack?: () => void; backIcon?: IconName; footer?: React.ReactNode }>) {
  const { c } = useDS();
  const ghost = c.text.primary + '0D';
  return (
    // Largura toda também no computador: a abertura (`BrandIntro`) termina na marca, à esquerda.
    <DSScreen padding={24} gap={22} bottomInset={40} maxWidth={null}>
      {onBack ? null : (
        <View pointerEvents="none" aria-hidden style={{ position: 'absolute', right: -60, top: 86, flexDirection: 'row', gap: 6 }}>
          {[blade.skew, blade.skewMirror, blade.skew].map((skew, i) => (
            <View key={i} style={{ width: 56, height: 170, borderRadius: 12, backgroundColor: ghost, transform: [{ skewX: skew }] }} />
          ))}
        </View>
      )}
      {onBack ? (
        <View style={{ alignSelf: 'flex-start', marginTop: 10 }}>
          <IconButton icon={backIcon} accessibilityLabel={backIcon === 'close' ? 'Fechar' : 'Voltar'} onPress={onBack} />
        </View>
      ) : (
        <View style={{ marginTop: AUTH_BRAND_POSITION.top - 6, marginBottom: 6 }}>
          <BrandMark />
        </View>
      )}
      <View style={{ gap: 8 }}>
        {onBack ? (
          <DSText accessibilityRole="header" variant="pageTitle">
            {title}
          </DSText>
        ) : (
          <View accessible accessibilityRole="header" accessibilityLabel={[title, titleLight].filter(Boolean).join(' ')} style={{ marginTop: 32 }}>
            <DSText variant="display">{title}</DSText>
            {titleLight ? (
              <DSText variant="displayLight" tone="secondary">
                {titleLight}
              </DSText>
            ) : null}
          </View>
        )}
        {subtitle ? (
          <DSText variant="text" tone="secondary">
            {subtitle}
          </DSText>
        ) : null}
      </View>
      <View style={{ gap: 14 }}>{children}</View>
      {footer}
    </DSScreen>
  );
}
