import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/ui';
import { BottomSheet, cardSurface, DSText, Icon, Press, PrimaryButton, SegmentedControl, TextButton, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useAuthorizations, useCommunityFeatures, useComposer, useGroups, usePublish, type PublishInput } from '../api';
import { statValue } from '../model/format';

type Kind = 'post' | 'question';
/** `followers`, `public` ou o id do grupo. */
type Audience = string;

/** Lâmina inclinada dos anexos (mesma marca do feed). */
function Mark({ color }: { color: string }) {
  return <View style={{ width: 8, height: 32, marginLeft: 4, borderRadius: 2, backgroundColor: color, transform: [{ skewX: '-26deg' }] }} />;
}

/**
 * Nova publicação (mock "ComPublicar"), em tela inteira: Cancelar · título · Publicar no topo; Publicação ou Pergunta;
 * o texto; "Anexar" (o último treino, só nome e duração, ou números escolhidos com consentimento, CM-07) e "Quem vê"
 * (Seguidores com a flag `follow`, Público e os squads). Publicar para todos pede, uma vez, a comunidade aberta.
 * Pergunta (RN-CM-38) não leva números.
 */
export function ComposerSheet({
  visible,
  onClose,
  initialKind = 'post',
  initialGroupId,
}: {
  visible: boolean;
  onClose: () => void;
  /** "Fazer uma pergunta" do grupo abre já em Pergunta, para o grupo. */
  initialKind?: Kind;
  initialGroupId?: string;
}) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const confirm = useConfirm();
  const composer = useComposer(visible);
  const follow = !!useCommunityFeatures().data?.follow;
  // Squads e grupos oficiais em que você está (mock: uma linha "Grupo" com o nome).
  const squads = useGroups('mine', visible).data ?? [];
  const publish = usePublish();
  const { openCommunity, sharing } = useAuthorizations();
  const [kind, setKind] = useState<Kind>(initialKind);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Audience | null>(initialGroupId ?? null);
  const [attachWorkout, setAttachWorkout] = useState(true);
  const [stats, setStats] = useState<string[]>([]);
  const [askingConsent, setAskingConsent] = useState(false);

  const data = composer.data;
  const last = data?.lastSession;
  const isPost = kind === 'post';
  // Padrão do mock: Seguidores (com a flag `follow`); sem ela, Público.
  const audience = picked ?? (follow ? 'followers' : 'public');
  const chosenStats = isPost ? stats : [];
  const workout = isPost && attachWorkout && !!last?.sessionId && !chosenStats.length;
  const canPublish = isPost ? !!text.trim() || workout || chosenStats.length > 0 : text.trim().length >= 10;

  const audiences = [
    ...(follow ? [{ value: 'followers', label: 'Seguidores', detail: 'Quem segue você' }] : []),
    { value: 'public', label: 'Público', detail: 'Toda a comunidade' },
    ...squads.map((g) => ({ value: g.id!, label: 'Grupo', detail: g.name ?? 'Squad' })),
  ];

  const pickKind = (next: Kind) => {
    setKind(next);
    // Mock: a pergunta vai para o grupo quando há um.
    if (next === 'question' && squads[0]?.id) setPicked(squads[0].id);
  };

  const toggleStat = (key: string) => {
    setStats((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));
    setAttachWorkout(false);
  };

  const submit = async () => {
    if (!canPublish || publish.isPending) return;
    const isGroup = audience !== 'public' && audience !== 'followers';
    if (audience === 'public' && !data?.openCommunity) {
      const ok = await confirm(
        'Participar da comunidade aberta?',
        'Suas publicações para "Público" ficam visíveis para todas as pessoas do app. Dá para desfazer em Conta.',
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
      groupId: isGroup ? audience : undefined,
      audience: isGroup ? 'GROUP' : audience === 'followers' ? 'FOLLOWERS' : 'PUBLIC',
      kind: isPost ? undefined : 'question',
      attachment: chosenStats.length
        ? { type: 'stats', keys: chosenStats, zone: Intl.DateTimeFormat().resolvedOptions().timeZone }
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

  const prompt = isPost ? 'O que você quer contar?' : 'Qual é a sua dúvida?';
  const ready = canPublish && !publish.isPending;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.background.primary }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: ds.layout.screenMargin, gap: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Press onPress={onClose} accessibilityRole="button" pressedScale={1} style={{ height: 44, justifyContent: 'center' }}>
              <DSText variant="text" tone="secondary">
                Cancelar
              </DSText>
            </Press>
            <DSText variant="cardTitle" accessibilityRole="header">
              Nova publicação
            </DSText>
            {/* Sem o esmaecido do Press desativado: o mock mostra o botão verde; aqui ele só fica mais leve até dar para publicar. */}
            <Press
              onPress={submit}
              accessibilityRole="button"
              accessibilityState={{ disabled: !ready, busy: publish.isPending }}
              style={{ height: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: ds.fixed.pulse.fill, justifyContent: 'center', opacity: ready ? 1 : 0.5 }}>
              <DSText variant="sectionLabel" style={{ color: ds.fixed.pulse.onFill }}>
                {publish.isPending ? 'Publicando…' : 'Publicar'}
              </DSText>
            </Press>
          </View>

          <SegmentedControl
            accessibilityLabel="Tipo"
            options={[
              { value: 'post', label: 'Publicação' },
              { value: 'question', label: 'Pergunta' },
            ]}
            value={kind}
            onChange={pickKind}
          />

          <View style={{ gap: 8 }}>
            <DSText variant="label" tone="secondary">
              {prompt}
            </DSText>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={isPost ? 'Como foi o treino, uma conquista, uma dica…' : 'Explique com detalhes para receber boas respostas'}
              placeholderTextColor={c.text.tertiary}
              accessibilityLabel={prompt}
              multiline
              maxLength={2000}
              textAlignVertical="top"
              style={{ ...ds.type.composerText, ...cardSurface(c), minHeight: 128, borderRadius: 20, padding: 16, color: c.text.primary }}
            />
          </View>

          {isPost && data ? (
            <View style={{ gap: 10 }}>
              <DSText variant="sectionLabel">Anexar</DSText>
              {last?.sessionId ? (
                <Press
                  onPress={() => {
                    setAttachWorkout(!workout);
                    if (!workout) setStats([]);
                  }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: workout }}
                  accessibilityLabel={`Anexar último treino: ${last.name}`}
                  pressedScale={1}
                  style={{
                    ...cardSurface(c),
                    borderRadius: 20,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    borderWidth: 2,
                    borderColor: workout ? c.text.primary : 'transparent',
                  }}>
                  <Mark color={c.text.primary} />
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <DSText variant="value" numberOfLines={1}>{`Último treino: ${last.name}`}</DSText>
                    <DSText variant="meta" numeric>{`${last.durationMin} min · só nome e duração`}</DSText>
                  </View>
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      borderWidth: workout ? 0 : 1.5,
                      borderColor: c.border.strong,
                      backgroundColor: workout ? ds.fixed.pulse.fill : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    {workout ? <Icon name="check" size={15} color={ds.fixed.pulse.onFill} /> : null}
                  </View>
                </Press>
              ) : null}
              {!data.sharingConsent ? (
                <Press
                  onPress={() => setAskingConsent(true)}
                  accessibilityRole="button"
                  pressedScale={1}
                  style={{ ...cardSurface(c), borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <Mark color={c.border.strong} />
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <DSText variant="value">Adicionar números</DSText>
                    <DSText variant="meta">Peso, treinos na semana, conformidade</DSText>
                  </View>
                  <Icon name="chevron-right" size={20} color={c.text.secondary} />
                </Press>
              ) : null}
              {data.sharingConsent && data.stats?.length ? (
                <View style={{ gap: 8 }}>
                  <DSText variant="meta">Escolha o que mostrar nesta publicação</DSText>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {data.stats.map((s) => {
                      const on = stats.includes(s.key!);
                      return (
                        <Press
                          key={s.key}
                          onPress={() => toggleStat(s.key!)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: on }}
                          pressedScale={0.96}
                          style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: on ? c.text.primary : c.layer.raised, justifyContent: 'center' }}>
                          <DSText variant="labelStrong" numeric style={{ color: on ? c.background.primary : c.text.primary }}>
                            {`${s.label} ${statValue(s)}`}
                          </DSText>
                        </Press>
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={{ gap: 10 }}>
            <DSText variant="sectionLabel">Quem vê</DSText>
            <View accessibilityRole="radiogroup" accessibilityLabel="Quem vê" style={{ ...cardSurface(c), borderRadius: 20, overflow: 'hidden' }}>
              {audiences.map((a, i) => {
                const on = audience === a.value;
                return (
                  <Press
                    key={a.value}
                    onPress={() => setPicked(a.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${a.label}: ${a.detail}`}
                    pressedScale={1}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 14,
                      paddingVertical: 14,
                      paddingHorizontal: ds.layout.rowPaddingH,
                      borderTopWidth: i ? 1 : 0,
                      borderTopColor: c.border.subtle,
                    }}>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <DSText variant="value">{a.label}</DSText>
                      <DSText variant="meta" numberOfLines={1}>
                        {a.detail}
                      </DSText>
                    </View>
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        borderWidth: on ? 2 : 1.5,
                        borderColor: on ? c.text.primary : c.border.strong,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.text.primary }} /> : null}
                    </View>
                  </Press>
                );
              })}
            </View>
            <DSText variant="meta" style={{ lineHeight: 19 }}>
              Números do corpo só aparecem quando você escolhe, e só nesta publicação.
            </DSText>
          </View>
        </ScrollView>

        <BottomSheet visible={askingConsent} onClose={() => setAskingConsent(false)} title="Compartilhar números">
          <View style={{ gap: 14 }}>
            <DSText variant="text" tone="secondary">
              Para mostrar peso e constância numa publicação, precisamos da sua permissão. Você escolhe os números em cada
              publicação, e pode retirar a permissão em Conta a qualquer momento: os números saem das publicações antigas.
            </DSText>
            <PrimaryButton
              size="sheet"
              title="Permitir"
              loading={sharing.isPending}
              onPress={() =>
                sharing.mutate(true, {
                  onSuccess: () => setAskingConsent(false),
                  onError: (error) => toast(error.message),
                })
              }
            />
            <TextButton title="Agora não" onPress={() => setAskingConsent(false)} style={{ alignSelf: 'center' }} />
          </View>
        </BottomSheet>
      </KeyboardAvoidingView>
    </Modal>
  );
}
