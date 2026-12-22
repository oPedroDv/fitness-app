import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { formatNumber } from '@/lib/format';
import {
  Avatar,
  Card,
  DSText,
  ds,
  Icon,
  Metric,
  Press,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  useDS,
} from '@/ui/inoveo';

import { dayPosition, splitWorkoutName, WEEK_LABELS } from '../model/home-summary';
import type { TodayPlan } from '../use-home-data';

const { fixed, blade } = ds;

/** Placa da linha de baixo em tela larga: mesma altura da vizinha. */
const wideCard: ViewStyle = { flex: 1, padding: ds.wide.cardPadding, borderRadius: ds.radius.hero };

/* ---------- Cabeçalho ---------- */

/** Data por extenso, saudação com o primeiro nome e o avatar, que abre a Conta. Sem marca: a tela é do usuário. */
export function HomeHeader({ date, greeting, initials }: { date: string; greeting: string; initials: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingTop: ds.spacing.lg }}>
      <View style={{ flex: 1, gap: ds.spacing.xs }}>
        <DSText variant="meta" tone="secondary">
          {date}
        </DSText>
        <DSText variant="greeting" accessibilityRole="header">
          {greeting}
        </DSText>
      </View>
      <Press onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Abrir Conta" pressedScale={0.94}>
        <Avatar initials={initials} size={40} />
      </Press>
    </View>
  );
}

/* ---------- Treino de hoje ---------- */

/**
 * Treino de hoje, o destaque da tela: nome grande (a segunda parte em peso leve) e o botão verde de 72 com o resumo
 * dentro. Sem placa: o nome é a composição.
 */
export function TodayHero({
  plan,
  loading,
  starting,
  error,
  onStart,
  ghost,
}: {
  plan: TodayPlan;
  /** Posição do treino no plano ("04"), em numeral fantasma atrás do nome (mock "Início"). */
  ghost?: number | null;
  loading?: boolean;
  starting: boolean;
  error?: string;
  onStart: () => void;
}) {
  if (loading) {
    return (
      <SkeletonGroup style={{ gap: ds.spacing.md }}>
        <SkeletonText variant="meta" width={110} />
        <SkeletonText variant="pageTitle" width="70%" />
        <Skeleton width="100%" height={72} radius={36} />
      </SkeletonGroup>
    );
  }
  const [main, second] = splitWorkoutName(plan.name);
  return (
    <View accessibilityLabel="Treino de hoje">
      {ghost ? (
        <View aria-hidden pointerEvents="none" style={{ position: 'absolute', right: -26, top: 22 }}>
          <DSText variant="ghost" numeric style={{ opacity: 0.05 }}>
            {String(ghost).padStart(2, '0')}
          </DSText>
        </View>
      ) : null}
      <DSText variant="overline" tone="secondary">
        Treino de hoje
      </DSText>
      <View style={{ marginTop: 10 }}>
        <DSText variant="display">{main}</DSText>
        {second ? <DSText variant="displayLight" tone="secondary">{second}</DSText> : null}
      </View>
      {plan.detail ? (
        <DSText variant="text" tone="secondary" style={{ marginTop: 14 }}>
          {plan.detail}
        </DSText>
      ) : null}
      <StartButton meta={plan.meta} starting={starting} onStart={onStart} style={{ marginTop: ds.spacing.xl }} />
      {error ? (
        <DSText variant="meta" tone="error" style={{ marginTop: ds.spacing.sm }}>
          {error}
        </DSText>
      ) : null}
    </View>
  );
}

/** Botão verde de 72 que começa o treino de hoje, com o resumo dentro. */
export function StartButton({ meta, starting, onStart, style }: { meta: string; starting: boolean; onStart: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Press
      onPress={onStart}
      disabled={starting}
      accessibilityRole="button"
      accessibilityLabel={`Começar treino. ${meta}`}
      accessibilityState={{ busy: starting }}
      style={[
        {
          height: 72,
          borderRadius: 36,
          backgroundColor: fixed.pulse.fill,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 26,
          paddingRight: 12,
        },
        style,
      ]}>
      <View style={{ gap: 2, flex: 1 }}>
        <DSText variant="cardTitle" style={{ color: fixed.pulse.onFill }}>{starting ? 'Preparando…' : 'Começar treino'}</DSText>
        <DSText variant="meta" style={{ color: 'rgba(10,11,10,0.72)' }} numberOfLines={1}>
          {meta}
        </DSText>
      </View>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: fixed.pulse.onFill, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="arrow-forward" size={20} color={fixed.pulse.fill} />
      </View>
    </Press>
  );
}

/* ---------- Semana ---------- */

/** Semana em Lâminas (dia feito em verde, hoje contornado) e o total de treinos ao lado. */
export function WeekStrip({
  minutes,
  today,
  sessions,
  planned,
  loading,
}: {
  minutes: number[];
  today: number;
  sessions: number;
  /** Treinos do plano na semana ("/4"); nulo sem plano. */
  planned?: number | null;
  loading?: boolean;
}) {
  const { c } = useDS();
  if (loading) return <Skeleton width="100%" height={68} radius={ds.radius.control} />;
  const label = `${sessions}${planned ? ` de ${planned}` : ''} ${sessions === 1 ? 'treino' : 'treinos'} nesta semana`;
  return (
    <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', gap: 9, paddingLeft: 12 }}>
        {minutes.map((m, i) => {
          // Mock "Início": feito em tinta, hoje com contorno verde, dias passados com contorno fraco e os que faltam
          // com contorno tracejado.
          const done = m > 0;
          const isToday = i === today;
          const faint = { borderWidth: 1.5, borderColor: c.text.secondary, opacity: 0.45 } as const;
          return (
            <View key={i} style={{ alignItems: 'center', gap: 8 }}>
              <View
                style={[
                  { width: 22, height: 44, borderRadius: 4, transform: [{ skewX: blade.skew }] },
                  done
                    ? { backgroundColor: c.text.primary }
                    : isToday
                      ? { borderWidth: 2, borderColor: c.brand.primary }
                      : i > today
                        ? { ...faint, borderStyle: 'dashed' }
                        : faint,
                ]}
              />
              <DSText variant={isToday ? 'captionStrong' : 'caption'} tone={isToday ? 'brand' : 'secondary'}>
                {WEEK_LABELS[i]}
              </DSText>
            </View>
          );
        })}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <DSText variant="stat" numeric>
            {sessions}
          </DSText>
          {planned ? (
            <DSText variant="unit" tone="secondary" numeric>
              {`/${planned}`}
            </DSText>
          ) : null}
        </View>
        <DSText variant="meta" tone="secondary">
          {sessions === 1 ? 'treino na semana' : 'treinos na semana'}
        </DSText>
      </View>
    </View>
  );
}

/* ---------- Indicadores ---------- */

export type Indicator = { value: string; unit?: string; label: string; delta?: string | null };

/** Três indicadores lado a lado, sem placa, separados por um fio. Tocar abre o Treino. */
export function IndicatorRow({ items, loading }: { items: Indicator[]; loading?: boolean }) {
  const { c } = useDS();
  if (loading) return <Skeleton width="100%" height={64} radius={ds.radius.control} />;
  return (
    <Press onPress={() => router.push('/training')} accessibilityRole="button" accessibilityLabel="Indicadores da semana: abrir Treino" style={{ flexDirection: 'row', marginHorizontal: -4 }}>
      {items.map((x, i) => (
        <View key={x.label} style={{ flex: 1, paddingHorizontal: 12, paddingVertical: 2, gap: 6, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.border.subtle }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
            <DSText variant="indicator" numeric>
              {x.value}
            </DSText>
            {x.unit ? <DSText variant="unit" tone="secondary">
                {x.unit}
              </DSText> : null}
          </View>
          <DSText variant="meta" tone="secondary">
            {x.label}
          </DSText>
          {x.delta ? (
            <DSText variant="captionStrong" tone="brand" numberOfLines={1}>
              {x.delta}
            </DSText>
          ) : null}
        </View>
      ))}
    </Press>
  );
}

/* ---------- Evolução física ---------- */

/** Linha do peso: tinta, com o ponto de hoje em verde Pulso. Desenhada na largura medida, para o ponto ficar redondo. */
function WeightLine({ values, height: H }: { values: number[]; height: number }) {
  const { c } = useDS();
  const [W, setW] = useState(320);
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => [6 + (i * (W - 12)) / Math.max(1, values.length - 1), 8 + (1 - (v - min) / range) * (H - 16)]);
  const last = pts[pts.length - 1];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width || 320)}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={c.text.primary} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={last[0]} cy={last[1]} r={6} fill={fixed.pulse.fill} stroke={c.layer.card} strokeWidth={3} />
      </Svg>
    </View>
  );
}

export function BodyCard({
  values,
  unit,
  change,
  since,
  until,
  loading,
  wide,
}: {
  values: number[];
  unit: string;
  change: string | null;
  since?: string;
  until?: string;
  loading?: boolean;
  /** Tela larga: numeral protagonista, mais respiro e gráfico mais alto. */
  wide?: boolean;
}) {
  const last = values[values.length - 1];
  const open = () => router.push('/training?view=progress');
  if (loading) return <Skeleton width="100%" height={wide ? 330 : 190} radius={ds.radius.card} />;
  return (
    <Card onPress={open} style={wide ? wideCard : undefined} accessibilityLabel={last !== undefined ? `Evolução física: ${formatNumber(last)} ${unit}${change ? `, ${change}` : ''}. Abrir Progresso` : 'Registrar peso'}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <DSText variant="cardTitle">Evolução física</DSText>
        <ChevronIcon />
      </View>
      {last === undefined ? (
        <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.md }}>
          Registre seu peso para acompanhar a evolução.
        </DSText>
      ) : (
        <>
          <View style={{ marginTop: ds.spacing.md, flexDirection: 'row', alignItems: 'baseline', gap: ds.spacing.sm, flexWrap: 'wrap' }}>
            <Metric size={wide ? 'numeral' : 'large'} value={formatNumber(last)} unit={unit} />
            {change && since ? (
              <DSText variant="meta" tone="secondary">
                <DSText variant="meta">{change}</DSText>
                {` desde ${since}`}
              </DSText>
            ) : null}
          </View>
          {values.length > 1 ? (
            <View style={{ marginTop: ds.spacing.md }}>
              <WeightLine values={values} height={wide ? 150 : 80} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
                <DSText variant="meta" tone="secondary">
                  {since}
                </DSText>
                <DSText variant="meta" tone="secondary">
                  {until}
                </DSText>
              </View>
            </View>
          ) : null}
        </>
      )}
    </Card>
  );
}

function ChevronIcon() {
  const { c } = useDS();
  return <Icon name="chevron-right" size={20} color={c.text.secondary} />;
}

/* ---------- Nutrição ---------- */

export function NutritionPlate({
  meals,
  kcal,
  protein,
  carbs,
  fat,
  now,
  loading,
  wide,
}: {
  meals: { eatenAt?: string }[];
  kcal?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  now: Date;
  loading?: boolean;
  wide?: boolean;
}) {
  const { c } = useDS();
  if (loading) return <Skeleton width="100%" height={wide ? 330 : 210} radius={ds.radius.card} />;
  const count = meals.length;
  const macros = [
    { label: 'Proteína', g: protein ?? 0, kcal: (protein ?? 0) * 4, color: c.text.primary },
    { label: 'Carboidratos', g: carbs ?? 0, kcal: (carbs ?? 0) * 4, color: c.text.secondary },
    { label: 'Gorduras', g: fat ?? 0, kcal: (fat ?? 0) * 9, color: c.layer.raised },
  ];
  const macroTotal = macros.reduce((s, m) => s + m.kcal, 0);
  const a11y = count ? `Nutrição: ${formatNumber(kcal ?? 0)} kcal em ${count} refeições hoje. Abrir Painel` : 'Nutrição: nenhuma refeição hoje. Abrir Painel';
  const counted = count ? `${count} ${count === 1 ? 'refeição' : 'refeições'} hoje` : 'Nenhuma refeição hoje';
  // Celular (mock "Início"): seção sem placa, título com linha embaixo; a web larga mantém a placa.
  const wrap = (children: ReactNode) =>
    wide ? (
      <Card onPress={() => router.push('/dashboard')} style={wideCard} accessibilityLabel={a11y}>
        {children}
      </Card>
    ) : (
      <Press onPress={() => router.push('/dashboard')} accessibilityRole="button" accessibilityLabel={a11y}>
        {children}
      </Press>
    );
  return (
    wrap(<>
      {wide ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <DSText variant="cardTitle">Nutrição</DSText>
          <DSText variant="meta" tone="secondary">
            {counted}
          </DSText>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
          <DSText variant="sectionTitle">Nutrição</DSText>
          <DSText variant="meta" tone="secondary">
            {counted}
          </DSText>
        </View>
      )}
      {count ? (
        <>
          <View style={{ marginTop: wide ? ds.spacing.md : ds.spacing.lg }}>
            <Metric size={wide ? 'numeral' : 'large'} value={formatNumber(Math.round(kcal ?? 0))} unit="kcal" />
          </View>
          {macroTotal > 0 ? (
            <View style={{ marginTop: ds.spacing.lg, flexDirection: 'row', height: wide ? 8 : 14, gap: wide ? 3 : 5, paddingLeft: wide ? 0 : 7 }}>
              {macros.map((m) =>
                m.kcal > 0 ? <View key={m.label} style={{ flex: m.kcal, borderRadius: 2, backgroundColor: m.color, transform: [{ skewX: blade.skew }] }} /> : null,
              )}
            </View>
          ) : null}
          <View style={{ marginTop: ds.spacing.lg, flexDirection: 'row', justifyContent: 'space-between' }}>
            {macros.map((m) => (
              <View key={m.label} style={{ gap: 2, flex: wide ? undefined : 1 }}>
                <DSText variant={wide ? 'value' : 'unit'} tone="primary" numeric>{`${formatNumber(Math.round(m.g))} g`}</DSText>
                <DSText variant="meta" tone="secondary">
                  {m.label}
                </DSText>
              </View>
            ))}
          </View>
          {wide ? <MealTimeline meals={meals} now={now} /> : <MealDay meals={meals} now={now} />}
        </>
      ) : (
        <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.md }}>
          Registre a primeira refeição do dia no Painel.
        </DSText>
      )}
    </>)
  );
}

/**
 * Celular (mock "Início"): o dia das 6h às 24h numa linha fina, uma lâmina de tinta por refeição e a marca verde de
 * agora, com "agora" escrito embaixo no lugar das horas que ele cobriria.
 */
function MealDay({ meals, now }: { meals: { eatenAt?: string }[]; now: Date }) {
  const { c } = useDS();
  const nowPos = dayPosition(now);
  const hours = [
    { label: '6h', at: 0 },
    { label: '12h', at: 1 / 3 },
    { label: '24h', at: 1 },
  ].filter((h) => Math.abs(h.at - nowPos) > 0.09);
  return (
    <View style={{ gap: 6, marginTop: ds.spacing.lg }} accessible accessibilityLabel="Horários das refeições de hoje">
      <View style={{ height: 28 }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 13, height: 1, backgroundColor: c.border.subtle }} />
        {meals.map((m, i) =>
          m.eatenAt ? (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: `${dayPosition(new Date(m.eatenAt)) * 100}%`,
                top: 4,
                width: 5,
                height: 20,
                borderRadius: 2,
                backgroundColor: c.text.primary,
                transform: [{ skewX: blade.skew }],
              }}
            />
          ) : null,
        )}
        <View style={{ position: 'absolute', left: `${nowPos * 100}%`, top: 8, width: 2, height: 12, backgroundColor: fixed.pulse.fill }} />
      </View>
      <View style={{ height: 16 }}>
        {hours.map((h) => (
          <DSText
            key={h.label}
            variant="caption"
            tone="secondary"
            numeric
            style={[{ position: 'absolute' }, h.at === 1 ? { right: 0 } : { left: `${h.at * 100}%` }]}>
            {h.label}
          </DSText>
        ))}
        {/* Centrado na marca; nas pontas, preso à borda para não sair da tela. */}
        <View
          style={[
            { position: 'absolute' },
            nowPos < 0.08 ? { left: 0 } : nowPos > 0.92 ? { right: 0 } : { left: `${nowPos * 100}%`, width: 60, marginLeft: -30, alignItems: 'center' },
          ]}>
          <DSText variant="captionStrong" tone="brand">
            agora
          </DSText>
        </View>
      </View>
    </View>
  );
}

/** Tela larga: o dia das 6h às 24h, com um ponto por refeição e a marca de agora. */
function MealTimeline({ meals, now }: { meals: { eatenAt?: string }[]; now: Date }) {
  const { c } = useDS();
  const nowPos = dayPosition(now);
  return (
    <View style={{ marginTop: ds.spacing.lg }} accessible accessibilityLabel="Horários das refeições de hoje">
      <View style={{ height: 14, justifyContent: 'center' }}>
        <View style={{ height: 2, borderRadius: 1, backgroundColor: c.layer.raised }} />
        <View style={{ position: 'absolute', left: 0, width: `${nowPos * 100}%`, height: 2, borderRadius: 1, backgroundColor: c.border.strong }} />
        {meals.map((m, i) =>
          m.eatenAt ? (
            <View
              key={i}
              style={{ position: 'absolute', left: `${dayPosition(new Date(m.eatenAt)) * 100}%`, marginLeft: -5, width: 10, height: 10, borderRadius: 5, backgroundColor: c.text.primary }}
            />
          ) : null,
        )}
        <View style={{ position: 'absolute', left: `${nowPos * 100}%`, marginLeft: -1, width: 2, height: 14, borderRadius: 1, backgroundColor: c.brand.primary }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        {['6h', '12h', '18h', '24h'].map((h) => (
          <DSText key={h} variant="caption" tone="secondary">
            {h}
          </DSText>
        ))}
      </View>
    </View>
  );
}
