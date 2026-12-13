import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useToast } from '@/ui';
import { BottomSheet, ChipGroup, DSText, PrimaryButton, SegmentedControl, Toggle, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useAuthorizations, useComposer, useGroups, usePublish, type PublishInput } from '../api';
import { statValue } from '../model/format';

const EVERYONE = 'everyone';

/**
 * Nova publicação (protótipo): texto, público (Todos ou um squad; padrão Todos, CM-24), anexar o último treino (só
 * nome e duração) ou números escolhidos (com consentimento, CM-07) e Publicar. Publicar para Todos pede, uma vez, a
 * autorização da comunidade aberta.
 */
export function ComposerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const composer = useComposer(visible);
  const squads = (useGroups('mine', visible).data ?? []).filter((g) => g.privacy === 'private');
  const publish = usePublish();
  const { openCommunity, sharing } = useAuthorizations();
  const [text, setText] = useState('');
  const [audience, setAudience] = useState(EVERYONE);
  const [attachWorkout, setAttachWorkout] = useState(true);
  const [stats, setStats] = useState<string[]>([]);

  const data = composer.data;
  const last = data?.lastSession;
  const workout = attachWorkout && !!last?.sessionId && !stats.length;
  const canPublish = !!text.trim() || workout || stats.length > 0;

  const askSharing = async () => {
    const ok = await confirm(
      'Compartilhar seus números?',
      'Você escolhe em cada publicação quais números aparecem (peso, treinos, conformidade). Dá para desfazer em Conta.',
      'Permitir',
    );
    if (ok) sharing.mutate(true, { onError: (error) => toast(error.message) });
  };

  const submit = async () => {
    if (!canPublish || publish.isPending) return;
    if (audience === EVERYONE && !data?.openCommunity) {
      const ok = await confirm(
        'Participar da comunidade aberta?',
        'Suas publicações para "Todos" ficam visíveis para todas as pessoas do app. Dá para desfazer em Conta.',
        'Participar',
      );
      if (!ok) return;
      try {
        await openCommunity.mutateAsync(true);
      } catch (error) {
        toast((error as Error).message);
        return;
      }
    }
    const body: PublishInput = {
      text: text.trim() || undefined,
      groupId: audience === EVERYONE ? undefined : audience,
      attachment: stats.length
        ? { type: 'stats', keys: stats, zone: Intl.DateTimeFormat().resolvedOptions().timeZone }
        : workout
          ? { type: 'workout', sessionId: last!.sessionId! }
          : undefined,
    };
    publish.mutate(body, {
      onSuccess: () => {
        onClose();
        toast('Publicado na comunidade');
      },
      onError: (error) => toast(error.message),
    });
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Nova publicação">
      <View style={{ gap: 14 }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Compartilhe sua evolução…"
          placeholderTextColor={c.text.tertiary}
          accessibilityLabel="Texto da publicação"
          multiline
          maxLength={2000}
          textAlignVertical="top"
          style={{ height: 110, borderRadius: 16, borderWidth: 1, borderColor: c.border.subtle, backgroundColor: c.background.input, padding: 14, color: c.text.primary, fontFamily: ds.fontFamily[500], fontSize: 15, lineHeight: 21 }}
        />
        {squads.length ? (
          <SegmentedControl
            accessibilityLabel="Quem vê"
            options={[{ value: EVERYONE, label: 'Todos' }, ...squads.map((g) => ({ value: g.id!, label: g.name ?? 'Squad' }))]}
            value={audience}
            onChange={setAudience}
          />
        ) : null}
        {last?.sessionId ? (
          <Toggle
            value={workout}
            onChange={(on) => {
              setAttachWorkout(on);
              if (on) setStats([]);
            }}
            label="Anexar último treino"
            detail={`${last.name} · ${last.durationMin} min · cargas não aparecem`}
          />
        ) : null}
        {data && !data.sharingConsent ? (
          <Toggle value={false} onChange={askSharing} label="Compartilhar meus números" detail="Peso, treinos e conformidade, só os que você escolher" />
        ) : null}
        {data?.sharingConsent && data.stats?.length ? (
          <View style={{ gap: 8 }}>
            <DSText style={{ fontFamily: ds.fontFamily[600], fontSize: 14.5 }}>Números (opcional)</DSText>
            <ChipGroup
              options={data.stats.map((s) => ({ value: s.key!, label: `${s.label} ${statValue(s)}` }))}
              values={stats}
              onChange={(key) => setStats((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]))}
            />
          </View>
        ) : null}
        <View style={{ opacity: canPublish ? 1 : 0.4 }}>
          <PrimaryButton title="Publicar" loading={publish.isPending} disabled={!canPublish} onPress={submit} />
        </View>
      </View>
    </BottomSheet>
  );
}
