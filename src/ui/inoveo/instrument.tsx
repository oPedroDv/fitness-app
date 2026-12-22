import { type PropsWithChildren, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { useFill } from './progress';
import { DSText } from './text';
import { useDS } from './theme';
import { blade, fixed, layout, radius, type } from './tokens';

/**
 * Peças da direção Instrumento (ADR 0005 do app): Lâmina, Cápsula e Métrica. A Placa é o `Card` (sem borda; no
 * escuro, 1 px de luz no topo) e a Dock é a `TabBar`.
 */

/** Fração entre 0 e 1 (valores inválidos viram 0). */
export function clampRatio(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.min(1, Math.max(0, value / max));
}

/**
 * Altura de cada barra da semana, em fração da maior: a barra vazia ainda mostra um toco (`floor`) para o dia existir
 * na leitura, e a semana sem nenhum valor fica toda no toco.
 */
export function bladeHeights(values: readonly number[], floor = 0.08): number[] {
  const max = Math.max(0, ...values.filter(Number.isFinite));
  return values.map((v) => (max === 0 ? floor : Math.max(floor, clampRatio(v, max))));
}

/** Uma barra Lâmina: retângulo inclinado 26°, como as barras da marca. `tone`: feito (verde), hoje (tinta) ou vazio. */
export function Blade({
  height,
  width = 10,
  tone = 'empty',
  mirror,
}: {
  height: number;
  width?: number;
  tone?: 'done' | 'today' | 'empty';
  mirror?: boolean;
}) {
  const { c } = useDS();
  const color = tone === 'done' ? c.brand.primary : tone === 'today' ? c.text.primary : c.layer.raised;
  return (
    <View
      style={{
        width,
        height,
        borderRadius: blade.radius,
        backgroundColor: color,
        transform: [{ skewX: mirror ? blade.skewMirror : blade.skew }],
      }}
    />
  );
}

/**
 * Semana em Lâminas: uma barra por dia, com rótulo embaixo. Dias com valor ficam verdes (feito); `today` marca o dia
 * atual em tinta quando ainda não tem valor.
 */
export function BladeWeek({
  values,
  labels,
  today,
  height = 72,
  accessibilityLabel,
}: {
  values: readonly number[];
  labels: readonly string[];
  today?: number;
  height?: number;
  accessibilityLabel: string;
}) {
  const heights = bladeHeights(values);
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
      {heights.map((h, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
          <View style={{ height, justifyContent: 'flex-end' }}>
            <Blade height={Math.round(h * height)} tone={values[i] > 0 ? 'done' : i === today ? 'today' : 'empty'} />
          </View>
          <DSText variant="meta" tone={i === today ? 'primary' : 'secondary'}>
            {labels[i]}
          </DSText>
        </View>
      ))}
    </View>
  );
}

/**
 * Progresso em Lâmina: trilho reto com o preenchimento cortado a 26° na ponta (o corte é a marca, o trilho é
 * neutro). Substitui as barras arredondadas onde o progresso é do usuário.
 */
export function BladeProgress({ value, max, height = 8, accessibilityLabel }: { value: number; max: number; height?: number; accessibilityLabel: string }) {
  const { c } = useDS();
  const ratio = clampRatio(value, max);
  const fill = useFill(ratio * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={{ height, borderRadius: blade.radius, backgroundColor: c.layer.raised, overflow: 'hidden' }}>
      {ratio > 0 ? (
        <Animated.View
          style={[
            {
              position: 'absolute',
              left: -height,
              top: 0,
              bottom: 0,
              paddingLeft: height,
              backgroundColor: c.brand.primary,
              borderRadius: blade.radius,
              transform: [{ skewX: blade.skew }],
            },
            fill,
          ]}
        />
      ) : null}
    </View>
  );
}

/**
 * Cápsula: o elemento "ao vivo" (cronômetro, descanso, desafio em andamento). Preta nos dois temas, raio 28, texto
 * claro. Só uma por tela.
 */
export function Capsule({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return (
    <View style={[{ backgroundColor: fixed.capsule.fill, borderRadius: radius.hero, padding: layout.heroPadding }, style]}>{children}</View>
  );
}

/**
 * Métrica: numeral leve (Geist 300, números tabulares) com unidade pequena ao lado e legenda em frase embaixo.
 * `size`: `numeral` (protagonista, uma por tela), `large` ou `medium`. `onCapsule` usa as cores da Cápsula.
 */
export function Metric({
  value,
  unit,
  label,
  size = 'medium',
  onCapsule,
  accent,
  trailing,
}: {
  value: string;
  unit?: string;
  label?: string;
  size?: 'numeral' | 'large' | 'medium';
  onCapsule?: boolean;
  /** Numeral em verde (só para "você, agora, feito"). */
  accent?: boolean;
  trailing?: ReactNode;
}) {
  const { c } = useDS();
  const role = size === 'numeral' ? type.numeral : size === 'large' ? type.numberLarge : type.numberMedium;
  const ink = onCapsule ? fixed.capsule.text : accent ? c.brand.primary : c.text.primary;
  const sub = onCapsule ? fixed.capsule.sub : c.text.secondary;
  const unitSize = Math.max(15, Math.round(role.fontSize * 0.32));
  return (
    <View accessible accessibilityLabel={[value, unit, label].filter(Boolean).join(' ')}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
        <DSText style={[role, { color: ink, fontVariant: ['tabular-nums'] }]}>{value}</DSText>
        {unit ? <DSText style={{ ...type.meta, fontSize: unitSize, color: sub, fontVariant: ['tabular-nums'] }}>{unit}</DSText> : null}
        {trailing}
      </View>
      {label ? <DSText style={{ ...type.meta, color: sub, marginTop: 2 }}>{label}</DSText> : null}
    </View>
  );
}
