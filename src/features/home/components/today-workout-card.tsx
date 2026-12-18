import { View } from 'react-native';

import { Card, DSText, ds, Icon, type IconName, Press, PrimaryButton, Skeleton, SkeletonGroup, SkeletonText, useDS } from '@/ui/inoveo';

export type TodayWorkout = {
  kicker: string;
  /** Sessão em andamento: o rótulo de topo fica verde (item ativo, ADR 0004 do app). */
  active?: boolean;
  name: string;
  meta: { icon: IconName; text: string }[];
  cta: string;
};

/**
 * "Seu treino de hoje" (protótipo, sem a foto), o card de destaque do Início (ADR 0004 do app): três estados — próximo
 * treino do plano, treino livre (sem plano) e sessão em andamento (cronômetro e "Continuar treino"). "Iniciar treino"
 * mostra "Preparando…" até a sessão abrir.
 */
export function TodayWorkoutCard({
  workout,
  loading,
  starting,
  error,
  onStart,
  onOpen,
}: {
  workout: TodayWorkout;
  /** Esqueleto enquanto o resumo da semana carrega (microinteração 5): mesmo card, mesmas alturas. */
  loading?: boolean;
  starting: boolean;
  error?: string;
  onStart: () => void;
  onOpen: () => void;
}) {
  const { c } = useDS();
  return (
    <Card level="hero" style={{ minHeight: 168 }}>
      {loading ? (
        <SkeletonGroup style={{ flex: 1 }}>
          <SkeletonText variant="overline" width={130} />
          <SkeletonText variant="numberMedium" width="55%" style={{ marginTop: ds.spacing.sm }} />
          <SkeletonText variant="meta" width="35%" style={{ marginTop: ds.spacing.sm }} />
          <View style={{ flex: 1, minHeight: ds.spacing.lg }} />
          <Skeleton width={172} height={42} radius={ds.radius.pill} />
        </SkeletonGroup>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.sm, paddingRight: 44 }}>
            <Icon name="fitness-center" size={18} color={c.data.training} />
            <DSText variant="overline" tone={workout.active ? 'brand' : 'secondary'} numberOfLines={1}>
              {workout.kicker}
            </DSText>
          </View>
          <DSText variant="numberMedium" style={{ marginTop: ds.spacing.sm, paddingRight: 44 }} numberOfLines={2}>
            {workout.name}
          </DSText>
          {workout.meta.length ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.lg, marginTop: ds.spacing.sm, flexWrap: 'wrap' }}>
              {workout.meta.map((m) => (
                <View key={m.icon} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={m.icon} size={16} color={c.text.secondary} />
                  <DSText variant="meta" numeric>
                    {m.text}
                  </DSText>
                </View>
              ))}
            </View>
          ) : null}
          <View style={{ flex: 1, minHeight: ds.spacing.lg }} />
          <PrimaryButton
            size="md"
            title={workout.cta}
            icon="play-arrow"
            loading={starting}
            loadingTitle="Preparando…"
            onPress={onStart}
            style={{ alignSelf: 'flex-start', minWidth: 172 }}
          />
          {error ? (
            <DSText variant="meta" tone="error" style={{ marginTop: ds.spacing.sm }}>
              {error}
            </DSText>
          ) : null}
        </>
      )}
      <Press
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel="Ver treinos"
        pressedScale={0.92}
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: c.layer.raised,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name="chevron-right" size={22} color={c.text.primary} />
      </Press>
    </Card>
  );
}
