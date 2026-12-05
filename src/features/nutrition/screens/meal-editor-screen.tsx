import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Meal, MealType } from '@/api/types';
import { formatDate, localDate, localDateTimeToIso, parseDecimal, splitLocal, toInput } from '@/lib/format';
import { Button, ChipGroup, confirm, FieldError, Loading, Screen, StackHeader, T, TextField, useToast } from '@/ui';

import { useCorrectMeal, useDeleteMeal, useMeal, useRecordMeal } from '../api';
import { MEAL_TYPE, NUTRIENTS, suggestedType } from '../model/meal';

type NutrientKey = 'energyKcal' | (typeof NUTRIENTS)[number]['key'];
const TYPES = (Object.keys(MEAL_TYPE) as MealType[]).map((value) => ({ value, label: MEAL_TYPE[value] }));

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** UC-NU-01/04: registrar ou corrigir refeição; valores nutricionais opcionais, informados pelo usuário. */
export function MealEditorScreen() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const existing = useMeal(params.id);
  if (params.id && existing.isPending) return <Loading />;
  return <Editor id={params.id} meal={existing.data} initialDate={params.date} />;
}

function Editor({ id, meal, initialDate }: { id?: string; meal?: Meal; initialDate?: string }) {
  const toast = useToast();
  const record = useRecordMeal();
  const correct = useCorrectMeal(id ?? '');
  const remove = useDeleteMeal();
  const save = id ? correct : record;
  const local = meal?.eatenAt ? splitLocal(meal.eatenAt) : undefined;
  const date = local?.date ?? initialDate ?? localDate();
  const [time, setTime] = useState(local?.time ?? (date !== localDate() ? '12:00' : nowTime()));
  const [type, setType] = useState<MealType | undefined>(meal?.type ?? suggestedType(Number(time.slice(0, 2))));
  const [description, setDescription] = useState(meal?.description ?? '');
  const [values, setValues] = useState<Record<NutrientKey, string>>({
    energyKcal: toInput(meal?.energyKcal),
    proteinGrams: toInput(meal?.proteinGrams),
    carbohydrateGrams: toInput(meal?.carbohydrateGrams),
    fatGrams: toInput(meal?.fatGrams),
  });
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const errors: Record<string, string> = {};
    const eatenAt = localDateTimeToIso(date, time);
    if (!eatenAt) errors.eatenAt = 'Use o formato HH:MM, como 12:30.';
    if (!description.trim()) errors.description = 'Descreva a refeição para salvar.';
    const nutrients: Partial<Record<NutrientKey, number>> = {};
    for (const key of Object.keys(values) as NutrientKey[]) {
      const parsed = parseDecimal(values[key]);
      if (parsed.invalid) errors[key] = 'Use um número, como 450 ou 12,5.';
      else nutrients[key] = parsed.value;
    }
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate(
      { type, eatenAt, description: description.trim(), ...nutrients },
      {
        onSuccess: () => {
          toast('Refeição salva');
          router.back();
        },
      },
    );
  };
  const error = (field: string) => localErrors[field] ?? fieldError(save.error, field);
  const nutrientError = NUTRIENTS.map((n) => error(n.key)).find(Boolean);

  return (
    <Screen
      gap={16}
      header={
        <StackHeader
          title={id ? 'Editar refeição' : 'Nova refeição'}
          back="‹ Cancelar"
          onBack={() => router.back()}
          action="Salvar"
          onAction={submit}
          actionDisabled={save.isPending}
        />
      }>
      <View style={{ gap: 8 }}>
        <T variant="label" color="muted">Tipo · {formatDate(date)}</T>
        <ChipGroup options={TYPES} value={type} onChange={setType} />
        <FieldError message={error('type')} />
      </View>
      <TextField
        label="Horário"
        value={time}
        onChangeText={setTime}
        placeholder="HH:MM"
        keyboardType="numbers-and-punctuation"
        error={error('eatenAt')}
        style={{ width: 140 }}
      />
      <TextField
        label="Descrição"
        value={description}
        onChangeText={setDescription}
        placeholder="O que você comeu"
        multiline
        error={error('description')}
      />
      <TextField
        label="Calorias (kcal)"
        value={values.energyKcal}
        onChangeText={(t) => setValues((v) => ({ ...v, energyKcal: t }))}
        placeholder="Opcional"
        keyboardType="decimal-pad"
        error={error('energyKcal')}
      />
      <View style={{ gap: 4 }}>
        <T variant="label" color="muted">Macronutrientes (g, opcional)</T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {NUTRIENTS.map((n) => (
            <View key={n.key} style={{ flex: 1, minWidth: 0 }}>
              <TextField
                label={n.label}
                smallLabel
                look="cell"
                height={48}
                value={values[n.key]}
                onChangeText={(t) => setValues((v) => ({ ...v, [n.key]: t }))}
                keyboardType="decimal-pad"
                accessibilityLabel={`${n.label} em gramas`}
              />
            </View>
          ))}
        </View>
        <FieldError message={nutrientError} />
      </View>
      <FieldError
        message={bannerMessage(save.error, ['type', 'eatenAt', 'description', 'energyKcal', ...NUTRIENTS.map((n) => n.key)]) ?? remove.error?.message}
      />
      <Button title="Salvar refeição" onPress={submit} loading={save.isPending} />
      {id ? (
        <Button
          title="Excluir refeição"
          variant="danger"
          onPress={async () => {
            if (await confirm('Excluir refeição', 'A refeição sairá do histórico e do resumo do dia.', 'Excluir')) {
              remove.mutate(id, {
                onSuccess: () => {
                  toast('Refeição excluída');
                  router.back();
                },
              });
            }
          }}
        />
      ) : null}
    </Screen>
  );
}
