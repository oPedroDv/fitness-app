import type { PropsWithChildren } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { BrandMark, DSScreen, DSText, IconButton, useDS, useWideLayout, type IconName } from '@/ui/inoveo';
import { blade } from '@/ui/inoveo/tokens';

/**
 * Onde a marca fica na tela Entrar, a partir da área segura do topo: o respiro do `DSScreen` (6) mais a margem da marca
 * (40), e o padding lateral (24). A abertura do app (`BrandIntro`) leva a marca até aqui; mude os dois juntos.
 */
export const AUTH_BRAND_POSITION = { top: 6 + 40, left: 24 } as const;
/** O mesmo em tela larga (web): o padding do painel da esquerda. */
export const AUTH_BRAND_POSITION_WIDE = { top: 48, left: 64 } as const;

/**
 * Moldura das telas de acesso (Instrumento): padding 24. Sem `onBack` (Entrar), a marca INOVEO no topo, três Lâminas
 * fantasmas à direita e o título grande em duas linhas (`titleLight` é a segunda, leve); com `onBack`, o botão redondo
 * de voltar (ou fechar) e o título de página. Em tela larga (web), a marca e o título ficam à esquerda e o formulário
 * numa placa à direita; `formTitle` é o título do formulário.
 */
type Props = PropsWithChildren<{
  title: string;
  titleLight?: string;
  subtitle?: string;
  formTitle?: string;
  onBack?: () => void;
  backIcon?: IconName;
  footer?: React.ReactNode;
}>;

export function AuthLayout(props: Props) {
  return useWideLayout() ? <AuthLayoutWide {...props} /> : <AuthLayoutPhone {...props} />;
}

function AuthLayoutPhone({
  title,
  titleLight,
  subtitle,
  onBack,
  backIcon = 'chevron-left',
  footer,
  children,
}: Props) {
  const { c } = useDS();
  const ghost = c.text.primary + '0D';
  return (
    <DSScreen padding={24} gap={22} bottomInset={40}>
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

/** Tela dividida (mock "Entrar" da página Versão web do canvas): marca, Lâminas fantasmas e título; formulário ao lado. */
function AuthLayoutWide({ title, titleLight, subtitle, formTitle, onBack, backIcon = 'chevron-left', footer, children }: Props) {
  const { c } = useDS();
  const roomy = useWindowDimensions().width >= 1280;
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.background.primary }}>
      <View
        style={{
          flex: 1.2,
          minWidth: 0,
          overflow: 'hidden',
          justifyContent: 'space-between',
          paddingTop: AUTH_BRAND_POSITION_WIDE.top,
          paddingHorizontal: AUTH_BRAND_POSITION_WIDE.left,
          paddingBottom: 64,
        }}>
        <View pointerEvents="none" aria-hidden style={{ position: 'absolute', right: -40, top: '50%', marginTop: -330, flexDirection: 'row', gap: 18 }}>
          {[blade.skew, blade.skewMirror, blade.skew].map((skew, i) => (
            <View key={i} style={{ width: 150, height: 660, borderRadius: 26, backgroundColor: c.text.primary + '0D', transform: [{ skewX: skew }] }} />
          ))}
        </View>
        <View style={{ alignItems: 'flex-start' }}>
          <BrandMark />
        </View>
        <View style={{ gap: 20 }}>
          <View accessible accessibilityRole="header" accessibilityLabel={[title, titleLight].filter(Boolean).join(' ')}>
            <DSText variant={roomy ? 'displayWide' : 'exerciseWide'}>{title}</DSText>
            {titleLight ? (
              <DSText variant={roomy ? 'displayWideLight' : 'exerciseWideLight'} tone="secondary">
                {titleLight}
              </DSText>
            ) : null}
          </View>
          {subtitle ? (
            <DSText variant="cardTitle" tone="secondary" style={{ maxWidth: 440 }}>
              {subtitle}
            </DSText>
          ) : null}
        </View>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, backgroundColor: c.layer.card }}
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 48 }}>
        <View style={{ width: '100%', maxWidth: 400, gap: 22 }}>
          {onBack ? (
            <View style={{ alignSelf: 'flex-start' }}>
              <IconButton icon={backIcon} accessibilityLabel={backIcon === 'close' ? 'Fechar' : 'Voltar'} onPress={onBack} />
            </View>
          ) : null}
          {formTitle ? <DSText variant="greeting">{formTitle}</DSText> : null}
          <View style={{ gap: 18 }}>{children}</View>
          {footer}
        </View>
      </ScrollView>
    </View>
  );
}
