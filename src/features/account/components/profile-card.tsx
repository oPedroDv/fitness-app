import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Modality, Profile } from '@/api/types';
import { parseBrDate, toBrDate } from '@/lib/format';
import { Button, Card, ChipGroup, FieldError, Segmented, T, TextField, useToast } from '@/ui';

import { useSaveProfile } from '../api';
import { cmToMeters, EXPERIENCE_LEVEL, metersToCm, MODALITY, SEX, type Level, type Sex } from '../model/profile';

const MODALITIES = (Object.keys(MODALITY) as Modality[]).map((value) => ({ value, label: MODALITY[value] }));
const LEVELS = (Object.keys(EXPERIENCE_LEVEL) as Level[]).map((value) => ({ value, label: EXPERIENCE_LEVEL[value] }));
const SEXES = [
  ...(Object.keys(SEX) as Sex[]).map((value) => ({ value, label: SEX[value] })),
  { value: 'NONE' as const, label: 'Não informar' },
];

/** UC-PR-01/03: perfil (modalidades, nível, altura; nascimento e sexo opcionais). Use com `key` do perfil carregado. */
export function ProfileCard({ profile }: { profile: Profile | undefined }) {
  const toast = useToast();
  const save = useSaveProfile();
  const p = profile?.configured ? profile : undefined;
  const [modalities, setModalities] = useState<Modality[]>(p?.modalities ?? []);
  const [level, setLevel] = useState<Level | undefined>(p?.experienceLevel);
  const [height, setHeight] = useState(cmToMeters(p?.heightCm));
  const [birthDate, setBirthDate] = useState(toBrDate(p?.birthDate));
  const [sex, setSex] = useState<Sex | 'NONE'>(p?.sex ?? 'NONE');
  const [dirty, setDirty] = useState(false);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const edit = <V,>(set: (v: V) => void) => (v: V) => {
    set(v);
    setDirty(true);
  };

  const submit = () => {
    const h = metersToCm(height);
    const date = parseBrDate(birthDate);
    const errors: Record<string, string> = {};
    if (h.invalid) errors.heightCm = 'Informe a altura em metros, como 1,75.';
    if (date.invalid) errors.birthDate = 'Use o formato DD/MM/AAAA.';
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate(
      { modalities, experienceLevel: level, heightCm: h.value, birthDate: date.value, sex: sex === 'NONE' ? undefined : sex },
      {
        onSuccess: () => {
          setDirty(false);
          toast('Perfil salvo');
        },
      },
    );
  };
  const error = (field: string) => localErrors[field] ?? fieldError(save.error, field);

  return (
    <Card gap={16}>
      <View style={{ gap: 8 }}>
        <T variant="label" color="muted">Modalidades que pratica</T>
        <ChipGroup options={MODALITIES} values={modalities} onToggle={edit(setModalities)} />
        <FieldError message={error('modalities')} />
      </View>
      <View style={{ gap: 8 }}>
        <T variant="label" color="muted">Nível de experiência</T>
        <Segmented options={LEVELS} value={level} onChange={(v) => v && edit(setLevel)(v)} />
        <FieldError message={error('experienceLevel')} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <T weight="semibold" size={15}>Altura</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 84 }}>
            <TextField
              value={height}
              onChangeText={edit(setHeight)}
              keyboardType="decimal-pad"
              placeholder="1,75"
              accessibilityLabel="Altura em metros"
              look="cell"
              background="bg"
              height={48}
            />
          </View>
          <T color="muted">m</T>
        </View>
      </View>
      <FieldError message={error('heightCm')} />
      <TextField
        label="Data de nascimento (opcional)"
        value={birthDate}
        onChangeText={edit(setBirthDate)}
        placeholder="DD/MM/AAAA"
        keyboardType="numbers-and-punctuation"
        background="bg"
        error={error('birthDate')}
      />
      <View style={{ gap: 8 }}>
        <T variant="label" color="muted">Sexo (opcional)</T>
        <Segmented options={SEXES} value={sex} onChange={(v) => v && edit(setSex)(v)} />
        <FieldError message={error('sex')} />
      </View>
      <FieldError message={bannerMessage(save.error, ['modalities', 'experienceLevel', 'heightCm', 'birthDate', 'sex'])} />
      {dirty || !p ? <Button title="Salvar perfil" onPress={submit} loading={save.isPending} /> : null}
    </Card>
  );
}
