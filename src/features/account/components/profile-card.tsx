import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Profile, ProfileModality as Modality } from '@/api/types';
import { parseBrDate, toBrDate } from '@/lib/format';
import { useToast } from '@/ui';
import { ChipGroup, DSText, PrimaryButton, SegmentedControl, TextField, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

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
  const { c } = useDS();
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

  const label = { fontFamily: fontFamily[600], fontSize: 13, color: c.text.secondary } as const;
  const err = (message?: string) => (message ? <DSText variant="caption" tone="error">{message}</DSText> : null);

  return (
    <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, padding: 16, gap: 16 }}>
      <View style={{ gap: 8 }}>
        <DSText style={label}>Modalidades que pratica</DSText>
        <ChipGroup
          options={MODALITIES}
          values={modalities}
          onChange={(v) => edit(setModalities)(modalities.includes(v) ? modalities.filter((m) => m !== v) : [...modalities, v])}
        />
        {err(error('modalities'))}
      </View>
      <View style={{ gap: 8 }}>
        <DSText style={label}>Nível de experiência</DSText>
        <SegmentedControl options={LEVELS} value={level} onChange={(v) => edit(setLevel)(v)} accessibilityLabel="Nível de experiência" />
        {err(error('experienceLevel'))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <TextField label="Altura (m)" value={height} onChangeText={edit(setHeight)} keyboardType="decimal-pad" placeholder="1,75" error={error('heightCm')} />
        </View>
        <View style={{ flex: 1.4, minWidth: 0 }}>
          <TextField
            label="Nascimento (opcional)"
            value={birthDate}
            onChangeText={edit(setBirthDate)}
            placeholder="DD/MM/AAAA"
            keyboardType="numbers-and-punctuation"
            error={error('birthDate')}
          />
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <DSText style={label}>Sexo (opcional)</DSText>
        <SegmentedControl options={SEXES} value={sex} onChange={(v) => edit(setSex)(v)} accessibilityLabel="Sexo" />
        {err(error('sex'))}
      </View>
      {err(bannerMessage(save.error, ['modalities', 'experienceLevel', 'heightCm', 'birthDate', 'sex']))}
      {dirty || !p ? <PrimaryButton size="md" title="Salvar perfil" onPress={submit} loading={save.isPending} loadingTitle="Salvando…" /> : null}
    </View>
  );
}
