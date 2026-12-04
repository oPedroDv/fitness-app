import { router } from 'expo-router';
import { useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Modality, ProfileInput } from '@/api/types';
import { useProfile, useSaveProfile } from '@/features/account/api';
import { parseBrDate, parseDecimal, toBrDate, toInput } from '@/lib/format';
import { EXPERIENCE_LEVEL, MODALITY, options, SEX } from '@/lib/labels';
import { Button, Choice, ErrorBanner, Loading, MultiChoice, Screen, TextField } from '@/ui/components';

type Sex = NonNullable<ProfileInput['sex']> | 'NONE';
type Level = NonNullable<ProfileInput['experienceLevel']>;

const SEX_OPTIONS = [...options(SEX), { value: 'NONE' as const, label: 'Prefiro não informar' }];

/** UC-PR-01/03: perfil individual; o servidor valida limites e obrigatoriedade. */
export default function ProfileScreen() {
  const profile = useProfile();
  const save = useSaveProfile();
  const [birthDate, setBirthDate] = useState('');
  const [height, setHeight] = useState('');
  const [sex, setSex] = useState<Sex>('NONE');
  const [modalities, setModalities] = useState<Modality[]>([]);
  const [level, setLevel] = useState<Level | undefined>();
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  // Preenche o formulário quando o perfil chega (ajuste de estado na renderização, sem effect).
  const [synced, setSynced] = useState(profile.data);
  const p = profile.data;
  if (p && p !== synced) {
    setSynced(p);
    if (p.configured) {
      setBirthDate(toBrDate(p.birthDate));
      setHeight(toInput(p.heightCm));
      setSex(p.sex ?? 'NONE');
      setModalities(p.modalities ?? []);
      setLevel(p.experienceLevel);
    }
  }

  if (profile.isPending) return <Loading />;

  const submit = () => {
    const date = parseBrDate(birthDate);
    const h = parseDecimal(height);
    const errors: Record<string, string> = {};
    if (date.invalid) errors.birthDate = 'Use o formato DD/MM/AAAA.';
    if (h.invalid) errors.heightCm = 'Informe um número, como 172 ou 172,5.';
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate(
      {
        birthDate: date.value,
        heightCm: h.value,
        sex: sex === 'NONE' ? undefined : sex,
        modalities,
        experienceLevel: level,
      },
      { onSuccess: () => router.back() },
    );
  };
  const error = (field: string) => localErrors[field] ?? fieldError(save.error, field);

  return (
    <Screen>
      <TextField label="Data de nascimento" value={birthDate} onChangeText={setBirthDate} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" error={error('birthDate')} />
      <TextField label="Altura (cm)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" error={error('heightCm')} />
      <Choice label="Sexo" options={SEX_OPTIONS} value={sex} onChange={setSex} error={error('sex')} />
      <MultiChoice label="Modalidades que pratica" options={options(MODALITY)} values={modalities} onChange={setModalities} error={error('modalities')} />
      <Choice label="Nível de experiência" options={options(EXPERIENCE_LEVEL)} value={level} onChange={setLevel} error={error('experienceLevel')} />
      <ErrorBanner message={bannerMessage(save.error, ['birthDate', 'heightCm', 'sex', 'modalities', 'experienceLevel'])} />
      <Button title="Salvar perfil" onPress={submit} loading={save.isPending} />
    </Screen>
  );
}
