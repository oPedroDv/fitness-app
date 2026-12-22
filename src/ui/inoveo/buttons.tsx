import { useId } from 'react';
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from 'react-native';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { FillSvg } from './fill-svg';

import { Icon, type IconName } from './icon';
import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius, touch } from './tokens';

type Common = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  /** Carregando: indicador girando e, se houver, o texto de espera ("Preparando…"). */
  loading?: boolean;
  loadingTitle?: string;
  /** Concluído: ícone de confirmação antes do texto. */
  done?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/**
 * Botão primário: pílula verde (`fixed.pulse`) e texto `onBrand` (igual nos dois temas). Mocks da nova direção:
 * `lg` = 60 / 17·600 (ação da tela: Entrar, Continuar, Salvar refeição), `sheet` = 56 / 16·600 (ação de folha) e
 * `md` = 42 / 14·600 (dentro de cards). Desativado fica em `layer.raised` com texto cinza (mock "Questionario"),
 * sem o esmaecido do `Press`.
 */
export function PrimaryButton({ title, size = 'lg', loading, loadingTitle, done, icon, disabled, onPress, style, accessibilityLabel }: Common & { size?: 'lg' | 'sheet' | 'md' }) {
  const { c } = useDS();
  const id = useId().replace(/:/g, '');
  const height = size === 'lg' ? 60 : size === 'sheet' ? 56 : 42;
  const label = size === 'lg' ? 17 : size === 'sheet' ? 16 : 14;
  const leading = loading ? 'progress' : done ? 'check' : icon;
  const off = !!disabled && !loading;
  const fg = off ? c.text.secondary : c.text.onBrand;
  return (
    <Press
      onPress={onPress}
      dimWhenDisabled={false}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ busy: !!loading }}
      style={[
        { height, borderRadius: radius.pill, overflow: 'hidden', justifyContent: 'center', paddingHorizontal: size === 'md' ? 18 : 22, backgroundColor: off ? c.layer.raised : undefined },
        style,
      ]}>
      {off ? null : (
        <FillSvg>
          {(w, h) => (
            <>
              <Defs>
                <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={fixed.primaryGradient[0]} />
                  <Stop offset="1" stopColor={fixed.primaryGradient[1]} />
                </LinearGradient>
              </Defs>
              <Rect width={w} height={h} fill={`url(#${id})`} />
            </>
          )}
        </FillSvg>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {leading === 'progress' ? <ActivityIndicator size="small" color={fg} /> : null}
        {leading && leading !== 'progress' ? <Icon name={leading as IconName} size={label + 4} color={fg} /> : null}
        <DSText style={{ fontFamily: fontFamily[600], fontSize: label, color: fg }} numberOfLines={1}>
          {loading && loadingTitle ? loadingTitle : title}
        </DSText>
      </View>
    </Press>
  );
}

/** Botão secundário: pílula 48 em `layer.raised` (ADR 0004), texto 14·700 (protótipo). `danger` usa a cor de erro. */
export function SecondaryButton({ title, loading, loadingTitle, done, icon, disabled, onPress, danger, style, accessibilityLabel }: Common & { danger?: boolean }) {
  const { c } = useDS();
  const color = danger ? c.feedback.error : c.text.primary;
  const leading = loading ? 'progress' : done ? 'check' : icon;
  return (
    <Press
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ busy: !!loading }}
      style={[{ height: 48, borderRadius: radius.pill, backgroundColor: danger ? c.feedback.errorSoft : c.layer.raised, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }, style]}>
      {leading === 'progress' ? <ActivityIndicator size="small" color={color} /> : null}
      {leading && leading !== 'progress' ? <Icon name={leading as IconName} size={18} color={color} /> : null}
      <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color }} numberOfLines={1}>
        {loading && loadingTitle ? loadingTitle : title}
      </DSText>
    </Press>
  );
}

/**
 * Link de ação ("Agora não", "Esqueci minha senha"): texto `text.secondary`, altura de toque 44 (ADR 0004: o verde fica
 * com a ação principal). `tone="brand"` para o link que é a ação da tela (ex.: "Criar conta" no Entrar).
 */
export function TextButton({
  title,
  onPress,
  icon,
  disabled,
  style,
  accessibilityLabel,
  tone = 'neutral',
}: Omit<Common, 'loading' | 'done'> & { tone?: 'brand' | 'neutral' }) {
  const { c } = useDS();
  const color = tone === 'brand' ? c.brand.primary : c.text.secondary;
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={[{ minHeight: touch.min, flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
      <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color }}>{title}</DSText>
      {icon ? <Icon name={icon} size={18} color={color} /> : null}
    </Press>
  );
}

/**
 * Botão só com ícone: círculo de 44 em `layer.raised` (ADR 0004), ícone 22 (protótipo). `outline` = fundo `surface.primary`
 * com borda (sino do Início). `selected` usa `brand.soft` e ícone `brand.primary`. Exige `accessibilityLabel`.
 */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = 'elevated',
  selected,
  disabled,
  badge,
}: {
  icon: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
  variant?: 'elevated' | 'outline';
  selected?: boolean;
  disabled?: boolean;
  /** Ponto de aviso no canto (notificações). */
  badge?: boolean;
}) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      pressedScale={0.94}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: !!selected }}
      style={{
        width: touch.min,
        height: touch.min,
        borderRadius: touch.min / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: selected ? c.brand.soft : variant === 'outline' ? c.surface.primary : c.layer.raised,
        borderWidth: variant === 'outline' ? 1 : 0,
        borderColor: c.border.subtle,
      }}>
      <Icon name={icon} size={22} color={selected ? c.brand.primary : c.text.primary} />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: 9,
            right: 10,
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: c.brand.primary,
            borderWidth: 2,
            borderColor: c.surface.primary,
          }}
        />
      ) : null}
    </Press>
  );
}
