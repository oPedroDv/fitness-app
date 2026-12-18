import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { BrandMark, DSScreen, DSText, IconButton, type IconName } from '@/ui/inoveo';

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
        <View style={{ marginTop: 40, marginBottom: 6 }}>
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
