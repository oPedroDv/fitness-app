import { useState } from 'react';
import { View } from 'react-native';

import { useToast } from '@/ui';
import { BottomSheet, ChipGroup, DSText, PrimaryButton, TextField, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useAuthorizations, useChallengeActions, useComposer } from '../api';

const PER_WEEK = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: String(n) }));
const WEEKS = [1, 2, 3, 4].map((n) => ({ value: String(n), label: n === 1 ? '1 semana' : `${n} semanas` }));

/** CM-26: desafio global "fazer N treinos", de 1 a 7 por semana, por 1 a 4 semanas; quem cria já participa. */
export function ChallengeSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const { create } = useChallengeActions();
  const { openCommunity } = useAuthorizations();
  const composer = useComposer(visible);
  const [title, setTitle] = useState('');
  const [perWeek, setPerWeek] = useState('3');
  const [weeks, setWeeks] = useState('2');
  const total = Number(perWeek) * Number(weeks);

  const submit = async () => {
    if (!title.trim() || create.isPending) return;
    if (!composer.data?.openCommunity) {
      const ok = await confirm(
        'Participar da comunidade aberta?',
        'Seu desafio e seu nome ficam visíveis para todas as pessoas do app. Dá para desfazer em Conta.',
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
    create.mutate(
      { title: title.trim(), perWeek: Number(perWeek), weeks: Number(weeks) },
      {
        onSuccess: () => {
          onClose();
          toast('Desafio criado');
        },
        onError: (error) => toast(error.message),
      },
    );
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Criar desafio">
      <View style={{ gap: 16 }}>
        <TextField label="Nome do desafio" placeholder="Ex.: Semana sem falhar" value={title} onChangeText={setTitle} maxLength={80} />
        <View style={{ gap: 8 }}>
          <DSText variant="label" tone="secondary">Treinos por semana</DSText>
          <ChipGroup options={PER_WEEK} value={perWeek} onChange={setPerWeek} />
        </View>
        <View style={{ gap: 8 }}>
          <DSText variant="label" tone="secondary">Duração</DSText>
          <ChipGroup options={WEEKS} value={weeks} onChange={setWeeks} />
        </View>
        <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12.5, color: c.text.secondary }}>
          Meta: {total} {total === 1 ? 'treino' : 'treinos'} até o fim. Começa agora e é visível para toda a comunidade.
        </DSText>
        <PrimaryButton title="Criar" loading={create.isPending} disabled={!title.trim()} onPress={submit} />
      </View>
    </BottomSheet>
  );
}
