import { router } from 'expo-router';
import { View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { formatNumber } from '@/lib/format';
import {
  Avatar,
  Capsule,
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

const { fixed, blade } = ds;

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

export type TodayPlan = { name: string; detail: string | null; meta: string };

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
}: {
  plan: TodayPlan;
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
      <Press
        onPress={onStart}
        disabled={starting}
        accessibilityRole="button"
        accessibilityLabel={`Começar treino. ${plan.meta}`}
        accessibilityState={{ busy: starting }}
        style={{
          marginTop: ds.spacing.xl,
          height: 72,
          borderRadius: 36,
          backgroundColor: fixed.pulse.fill,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 26,
          paddingRight: 12,
        }}>
        <View style={{ gap: 2, flex: 1 }}>
          <DSText variant="cardTitle" style={{ color: fixed.pulse.onFill }}>{starting ? 'Preparando…' : 'Começar treino'}</DSText>
          <DSText variant="meta" style={{ color: 'rgba(10,11,10,0.72)' }} numberOfLines={1}>
            {plan.meta}
          </DSText>
        </View>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: fixed.pulse.onFill, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrow-forward" size={20} color={fixed.pulse.fill} />
        </View>
      </Press>
      {error ? (
        <DSText variant="meta" tone="error" style={{ marginTop: ds.spacing.sm }}>
          {error}
        </DSText>
      ) : null}
    </View>
  );
}

/* ---------- Sessão em andamento ---------- */

/** Sessão em andamento na Cápsula: cronômetro grande, exercícios em Lâminas e a volta para a sessão. */
export function LiveCapsule({
  name,
  elapsed,
  done,
  total,
  onOpen,
}: {
  name: string;
  elapsed: string;
  done: number;
  total: number;
  onOpen: () => void;
}) {
  return (
    <View style={{ gap: 10 }}>
      <DSText variant="overline" tone="secondary">
        Sessão em andamento
      </DSText>
      <Capsule style={{ borderRadius: 36, paddingHorizontal: 22, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <DSText variant="label" style={{ color: fixed.capsule.sub, flex: 1 }} numberOfLines={1}>
            {total ? `${name} · ${done} de ${total}` : name}
          </DSText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: fixed.pulse.fill }} />
            <DSText variant="metaStrong" style={{ color: fixed.pulse.fill }}>
              Ao vivo
            </DSText>
          </View>
        </View>
        <DSText
          accessibilityLabel={`Tempo de treino ${elapsed}`}
          variant="clock"
          numeric
          style={{ color: fixed.capsule.text }}>
          {elapsed}
        </DSText>
        {total > 0 ? (
          <View style={{ flexDirection: 'row', gap: 5, paddingLeft: 6 }} accessible accessibilityLabel={`${done} de ${total} exercícios feitos`}>
            {Array.from({ length: total }, (_, i) => (
              <View
                key={i}
                style={{ flex: 1, height: 6, borderRadius: 2, backgroundColor: i < done ? fixed.pulse.fill : '#3A403C', transform: [{ skewX: blade.skew }] }}
              />
            ))}
          </View>
        ) : null}
        <Press
          onPress={onOpen}
          accessibilityRole="button"
          style={{ height: 48, borderRadius: 24, backgroundColor: fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
          <DSText variant="value" style={{ color: fixed.pulse.onFill }}>
            Voltar ao treino
          </DSText>
        </Press>
      </Capsule>
    </View>
  );
}

/* ---------- Semana ---------- */

/** Semana em Lâminas (dia feito em verde, hoje contornado) e o total de treinos ao lado. */
export function WeekStrip({
  minutes,
  today,
  sessions,
  planPercent,
  loading,
}: {
  minutes: number[];
  today: number;
  sessions: number;
  planPercent: number | null;
  loading?: boolean;
}) {
  const { c } = useDS();
  if (loading) return <Skeleton width="100%" height={68} radius={ds.radius.control} />;
  const label = `${sessions} ${sessions === 1 ? 'treino' : 'treinos'} nesta semana${planPercent != null ? `, ${planPercent}% do plano` : ''}`;
  return (
    <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', gap: 12, paddingLeft: 10 }}>
        {minutes.map((m, i) => {
          const done = m > 0;
          const isToday = i === today;
          return (
            <View key={i} style={{ alignItems: 'center', gap: 8, width: 18 }}>
              <View
                style={{
                  width: 14,
                  height: 40,
                  borderRadius: 4,
                  transform: [{ skewX: blade.skew }],
                  backgroundColor: done ? c.brand.primary : isToday ? 'transparent' : c.layer.raised,
                  borderWidth: !done && isToday ? 1.5 : 0,
                  borderColor: c.text.primary,
                }}
              />
              <DSText variant={isToday ? 'captionStrong' : 'caption'} tone={isToday ? 'primary' : 'secondary'}>
                {WEEK_LABELS[i]}
              </DSText>
            </View>
          );
        })}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <DSText variant="stat" numeric>
          {sessions}
        </DSText>
        <DSText variant="meta" tone="secondary">
          {sessions === 1 ? 'treino na semana' : 'treinos na semana'}
        </DSText>
        {planPercent != null ? (
          <DSText variant="meta" tone="brand">{`${planPercent}% do plano`}</DSText>
        ) : null}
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

/** Linha do peso: tinta, com o ponto de hoje em verde Pulso. */
function WeightLine({ values }: { values: number[] }) {
  const { c } = useDS();
  const W = 320;
  const H = 80;
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => [6 + (i * (W - 12)) / Math.max(1, values.length - 1), 8 + (1 - (v - min) / range) * (H - 16)]);
  const last = pts[pts.length - 1];
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={c.text.primary} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={last[0]} cy={last[1]} r={6} fill={fixed.pulse.fill} stroke={c.layer.card} strokeWidth={3} />
    </Svg>
  );
}

export function BodyCard({
  values,
  unit,
  change,
  since,
  until,
  loading,
}: {
  values: number[];
  unit: string;
  change: string | null;
  since?: string;
  until?: string;
  loading?: boolean;
}) {
  const last = values[values.length - 1];
  const open = () => router.push('/training?view=progress');
  if (loading) return <Skeleton width="100%" height={190} radius={ds.radius.card} />;
  return (
    <Card onPress={open} accessibilityLabel={last !== undefined ? `Evolução física: ${formatNumber(last)} ${unit}${change ? `, ${change}` : ''}. Abrir Progresso` : 'Registrar peso'}>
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
            <Metric size="large" value={formatNumber(last)} unit={unit} />
            {change && since ? (
              <DSText variant="meta" tone="secondary">
                <DSText variant="meta">{change}</DSText>
                {` desde ${since}`}
              </DSText>
            ) : null}
          </View>
          {values.length > 1 ? (
            <View style={{ marginTop: ds.spacing.md }}>
              <WeightLine values={values} />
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
}: {
  meals: { eatenAt?: string }[];
  kcal?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  now: Date;
  loading?: boolean;
}) {
  const { c } = useDS();
  if (loading) return <Skeleton width="100%" height={210} radius={ds.radius.card} />;
  const count = meals.length;
  const macros = [
    { label: 'Proteína', g: protein ?? 0, kcal: (protein ?? 0) * 4, color: c.text.primary },
    { label: 'Carboidratos', g: carbs ?? 0, kcal: (carbs ?? 0) * 4, color: c.text.secondary },
    { label: 'Gorduras', g: fat ?? 0, kcal: (fat ?? 0) * 9, color: c.layer.raised },
  ];
  const macroTotal = macros.reduce((s, m) => s + m.kcal, 0);
  return (
    <Card onPress={() => router.push('/dashboard')} accessibilityLabel={count ? `Nutrição: ${formatNumber(kcal ?? 0)} kcal em ${count} refeições hoje. Abrir Painel` : 'Nutrição: nenhuma refeição hoje. Abrir Painel'}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <DSText variant="cardTitle">Nutrição</DSText>
        <DSText variant="meta" tone="secondary">
          {count ? `${count} ${count === 1 ? 'refeição' : 'refeições'} hoje` : 'Nenhuma refeição hoje'}
        </DSText>
      </View>
      {count ? (
        <>
          <View style={{ marginTop: ds.spacing.md }}>
            <Metric size="large" value={formatNumber(Math.round(kcal ?? 0))} unit="kcal" />
          </View>
          {macroTotal > 0 ? (
            <View style={{ marginTop: ds.spacing.lg, flexDirection: 'row', height: 8, gap: 3 }}>
              {macros.map((m) =>
                m.kcal > 0 ? <View key={m.label} style={{ flex: m.kcal, borderRadius: 2, backgroundColor: m.color, transform: [{ skewX: blade.skew }] }} /> : null,
              )}
            </View>
          ) : null}
          <View style={{ marginTop: ds.spacing.md, flexDirection: 'row', justifyContent: 'space-between' }}>
            {macros.map((m) => (
              <View key={m.label} style={{ gap: 2 }}>
                <DSText variant="value" numeric>{`${formatNumber(Math.round(m.g))} g`}</DSText>
                <DSText variant="meta" tone="secondary">
                  {m.label}
                </DSText>
              </View>
            ))}
          </View>
          <MealTimeline meals={meals} now={now} />
        </>
      ) : (
        <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.md }}>
          Registre a primeira refeição do dia no Painel.
        </DSText>
      )}
    </Card>
  );
}

/** O dia das 6h às 24h, com um ponto por refeição e a marca de agora. */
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
