import { View } from 'react-native';

import { Capsule, DSText, ds, Press } from '@/ui/inoveo';

const { fixed, blade } = ds;

/**
 * Sessão em andamento na Cápsula (ADR 0005 do app): cronômetro grande, exercícios em Lâminas e a volta para a sessão.
 * Usada no Início e no Treino. `wide` é a versão de tela larga: cronômetro maior, com o botão ao lado.
 */
export function LiveCapsule({
  name,
  elapsed,
  done,
  total,
  onOpen,
  wide,
}: {
  name: string;
  elapsed: string;
  done: number;
  total: number;
  onOpen: () => void;
  wide?: boolean;
}) {
  const time = (
    <DSText accessibilityLabel={`Tempo de treino ${elapsed}`} variant={wide ? 'clockWide' : 'clock'} numeric style={{ color: fixed.capsule.text }}>
      {elapsed}
    </DSText>
  );
  const back = (
    <Press
      onPress={onOpen}
      accessibilityRole="button"
      style={{
        height: wide ? 56 : 48,
        borderRadius: wide ? 28 : 24,
        paddingHorizontal: wide ? 28 : 0,
        backgroundColor: fixed.pulse.fill,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <DSText variant="value" style={{ color: fixed.pulse.onFill }}>
        Voltar ao treino
      </DSText>
    </Press>
  );
  return (
    <View style={{ gap: 10 }}>
      <DSText variant="overline" tone="secondary">
        Sessão em andamento
      </DSText>
      <Capsule style={wide ? { borderRadius: 40, paddingVertical: 36, paddingHorizontal: 40, gap: 28 } : { borderRadius: 36, paddingHorizontal: 22, gap: 14 }}>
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
        {wide ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24 }}>
            {time}
            {back}
          </View>
        ) : (
          time
        )}
        {total > 0 ? (
          <View style={{ flexDirection: 'row', gap: 5, paddingLeft: 6 }} accessible accessibilityLabel={`${done} de ${total} exercícios feitos`}>
            {Array.from({ length: total }, (_, i) => (
              <View
                key={i}
                style={{ flex: 1, height: wide ? 10 : 6, borderRadius: wide ? 3 : 2, backgroundColor: i < done ? fixed.pulse.fill : '#3A403C', transform: [{ skewX: blade.skew }] }}
              />
            ))}
          </View>
        ) : null}
        {wide ? null : back}
      </Capsule>
    </View>
  );
}
