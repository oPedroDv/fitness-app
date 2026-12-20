import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { BrandMark, DSScreen, DSText, IconButton, type IconName } from '@/ui/inoveo';

/**
 * Onde a marca fica na tela Entrar, a partir da área segura do topo: o respiro do `DSScreen` (6) mais a margem da marca
 * (40), e o padding lateral (24). A abertura do app (`BrandIntro`) leva a marca até aqui; mude os dois juntos.
 */
export const AUTH_BRAND_POSITION = { top: 6 + 40, left: 24 } as const;

/**
 * Moldura das telas de acesso (protótipo): padding 24. Sem `onBack` (Entrar), a marca INOVEO no topo e título 32; com
 * `onBack`, o botão redondo de voltar (ou fechar) e título 30. Subtítulo 15, secundário.
 */
export function AuthLayout({
  title,
  subtitle,
  onBack,
  backIcon = 'arrow-back',
  footer,
  children,
}: PropsWithChildren<{ title: string; subtitle?: string; onBack?: () => void; backIcon?: IconName; footer?: React.ReactNode }>) {
  return (
    <DSScreen padding={24} gap={22} bottomInset={40}>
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
        <DSText accessibilityRole="header" variant="pageTitle">
          {title}
        </DSText>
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
