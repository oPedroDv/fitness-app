import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useToast } from '@/ui';
import { BottomSheet, PrimaryButton, TextField } from '@/ui/inoveo';

import { useSquadActions } from '../api';

/** Criar squad (nome) ou entrar com o código de convite (CM-25). Ao terminar, abre o squad. */
export function SquadSheet({ mode, onClose }: { mode: 'create' | 'join' | null; onClose: () => void }) {
  const toast = useToast();
  const { create, join } = useSquadActions();
  const [value, setValue] = useState('');
  const creating = mode === 'create';
  const action = creating ? create : join;

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    action.mutate(text, {
      onSuccess: (group) => {
        onClose();
        toast(creating ? 'Squad criado' : 'Você entrou no squad');
        if (group?.id) router.push(`/community/group/${group.id}`);
      },
      onError: (error) => toast(error.message),
    });
  };

  return (
    <BottomSheet visible={!!mode} onClose={onClose} title={creating ? 'Criar squad' : 'Usar código'}>
      <View style={{ gap: 14 }}>
        <TextField
          label={creating ? 'Nome do squad' : 'Código de convite'}
          placeholder={creating ? 'Ex.: Squad Manhã' : 'Ex.: K7P2QX'}
          value={value}
          onChangeText={setValue}
          autoCapitalize={creating ? 'sentences' : 'characters'}
          maxLength={creating ? 60 : 12}
          onSubmitEditing={submit}
        />
        <PrimaryButton size="sheet" title={creating ? 'Criar' : 'Entrar'} loading={action.isPending} disabled={!value.trim()} onPress={submit} />
      </View>
    </BottomSheet>
  );
}
