import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import type { MealType } from '@/api/types';
import { useCorrectMeal, useDeleteMeal, useMeal, useRecordMeal } from '@/features/diary/api';
import { formatDate, localDate, localDateTimeToIso, parseDecimal, splitLocal, toInput } from '@/lib/format';
import { MEAL_TYPE, options } from '@/lib/labels';
import { Button, Choice, ErrorBanner, Loading, Muted, Row, Screen, TextField } from '@/ui/components';
import { confirm } from '@/ui/confirm';

const NUTRIENTS = [
  { key: 'energyKcal', label: 'Energia (kcal)' },
  { key: 'proteinGrams', label: 'Proteínas (g)' },
  { key: 'carbohydrateGrams', label: 'Carboidratos (g)' },
  { key: 'fatGrams', label: 'Gorduras (g)' },
] as const;
type NutrientKey = (typeof NUTRIENTS)[number]['key'];

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** UC-NU-01/04: registrar ou corrigir refeição; valores nutricionais opcionais, informados pelo usuário. */
export default function MealEditor() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const existing = useMeal(params.id);
  const record = useRecordMeal();
  const correct = useCorrectMeal(params.id ?? '');
  const remove = useDeleteMeal();
  const save = params.id ? correct : record;
  const [date, setDate] = useState(params.date ?? localDate());
  const [time, setTime] = useState(params.date && params.date !== localDate() ? '12:00' : nowTime());
  const [type, setType] = useState<MealType | undefined>();
  const [description, setDescription] = useState('');
  const [values, setValues] = useState<Record<NutrientKey, string>>({ energyKcal: '', proteinGrams: '', carbohydrateGrams: '', fatGrams: '' });
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const loaded = useRef(false);

  useEffect(() => {
    const m = existing.data;
    if (!m || loaded.current) return;
    loaded.current = true;
    const local = splitLocal(m.eatenAt!);
    setDate(local.date);
    setTime(local.time);
    setType(m.type);
    setDescription(m.description ?? '');
    setValues({
      energyKcal: toInput(m.energyKcal),
      proteinGrams: toInput(m.proteinGrams),
      carbohydrateGrams: toInput(m.carbohydrateGrams),
      fatGrams: toInput(m.fatGrams),
    });
  }, [existing.data]);

  if (params.id && existing.isPending) return <Loading />;

  const submit = () => {
    const errors: Record<string, string> = {};
    const eatenAt = localDateTimeToIso(date, time);
    if (!eatenAt) errors.eatenAt = 'Use o formato HH:MM, como 12:30.';
    const nutrients: Partial<Record<NutrientKey, number>> = {};
    for (const n of NUTRIENTS) {
      const parsed = parseDecimal(values[n.key]);
      if (parsed.invalid) errors[n.key] = 'Use um número, como 450 ou 12,5.';
      else nutrients[n.key] = parsed.value;
    }
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate({ type, eatenAt, description: description.trim(), ...nutrients }, { onSuccess: () => router.back() });
  };
  const error = (field: string) => localErrors[field] ?? fieldError(save.error, field);

  return (
    <Screen>
      <Muted>{formatDate(date)}</Muted>
      <Choice label="Refeição" options={options(MEAL_TYPE)} value={type} onChange={setType} error={error('type')} />
      <TextField label="Horário" value={time} onChangeText={setTime} placeholder="HH:MM" keyboardType="numbers-and-punctuation" error={error('eatenAt')} />
      <TextField label="O que você comeu" value={description} onChangeText={setDescription} multiline error={error('description')} />
      <Muted>Valores nutricionais são opcionais e informados por você.</Muted>
      <Row>
        {NUTRIENTS.map((n) => (
          <TextField
            key={n.key}
            label={n.label}
            value={values[n.key]}
            onChangeText={(text) => setValues((v) => ({ ...v, [n.key]: text }))}
            keyboardType="decimal-pad"
            error={error(n.key)}
            style={{ minWidth: 140 }}
          />
        ))}
      </Row>
      <ErrorBanner message={bannerMessage(save.error, ['type', 'eatenAt', 'description', ...NUTRIENTS.map((n) => n.key)])} />
      <Button title="Salvar refeição" onPress={submit} loading={save.isPending} />
      {params.id ? (
        <Button
          title="Excluir refeição"
          variant="link"
          onPress={async () =>
            (await confirm('Excluir refeição', 'A refeição sairá do histórico e do resumo do dia.', 'Excluir')) &&
            remove.mutate(params.id!, { onSuccess: () => router.back() })
          }
        />
      ) : null}
      <ErrorBanner message={remove.error?.message} />
    </Screen>
  );
}
