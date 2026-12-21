import { View } from 'react-native';

import { Capsule, DSText, ds, Press } from '@/ui/inoveo';

const { fixed, blade } = ds;

/**
 * Sessão em andamento na Cápsula (ADR 0005 do app): cronômetro grande, exercícios em Lâminas e a volta para a sessão.
 * Usada no Início e no Treino.
 */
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
