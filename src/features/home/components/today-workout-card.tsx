import { View } from 'react-native';

import { DSText, Icon, type IconName, Press, PrimaryButton, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

export type TodayWorkout = {
  kicker: string;
  name: string;
  meta: { icon: IconName; text: string }[];
  cta: string;
};

/**
 * "Seu treino de hoje" (protótipo, sem a foto): três estados — próximo treino do plano, treino livre (sem plano) e
 * sessão em andamento (cronômetro e "Continuar treino"). "Iniciar treino" mostra "Preparando…" até a sessão abrir.
 */
export function TodayWorkoutCard({
  workout,
  starting,
  error,
  onStart,
  onOpen,
}: {
  workout: TodayWorkout;
  starting: boolean;
  error?: string;
  onStart: () => void;
  onOpen: () => void;
}) {
  const { c } = useDS();
  return (
    <View
      style={{
        minHeight: 168,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        paddingVertical: 18,
        paddingHorizontal: 20,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingRight: 44 }}>
        <Icon name="fitness-center" size={22} color={c.brand.primary} />
        <DSText style={{ fontFamily: fontFamily[600], fontSize: 14.5 }} numberOfLines={1}>
          {workout.kicker}
        </DSText>
      </View>
      <DSText variant="numberCard" style={{ marginTop: 10, paddingRight: 44 }} numberOfLines={2}>
        {workout.name}
      </DSText>
      {workout.meta.length ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
          {workout.meta.map((m) => (
            <View key={m.icon} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name={m.icon} size={17} color={c.text.secondary} />
              <DSText numeric style={{ fontSize: 13 }}>
                {m.text}
              </DSText>
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ flex: 1, minHeight: 14 }} />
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
        <DSText variant="caption" tone="error" style={{ marginTop: 8 }}>
          {error}
        </DSText>
      ) : null}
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
          backgroundColor: c.surface.elevated,
          borderWidth: 1,
          borderColor: c.border.subtle,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name="chevron-right" size={22} color={c.text.primary} />
      </Press>
    </View>
  );
}
