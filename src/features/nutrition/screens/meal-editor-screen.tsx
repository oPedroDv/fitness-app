import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Meal, MealType } from '@/api/types';
import { formatDate, localDate, localDateTimeToIso, parseDecimal, splitLocal, toInput } from '@/lib/format';
import { useToast } from '@/ui';
import { ChipGroup, DSScreen, DSStackHeader, DSText, PrimaryButton, SecondaryButton, TextField, useConfirm, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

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
  const { c } = useDS();
  if (params.id && existing.isPending) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background.primary, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={c.brand.primary} />
      </View>
    );
  }
  return <Editor id={params.id} meal={existing.data} initialDate={params.date} />;
}

function Editor({ id, meal, initialDate }: { id?: string; meal?: Meal; initialDate?: string }) {
  const toast = useToast();
  const confirm = useConfirm();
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

  const failure =
    bannerMessage(save.error, ['type', 'eatenAt', 'description', 'energyKcal', ...NUTRIENTS.map((n) => n.key)]) ?? remove.error?.message;
  const onDelete = async () => {
    if (!id) return;
    if (await confirm('Excluir refeição?', 'A refeição sairá do histórico e do resumo do dia.', 'Excluir', { danger: true })) {
      remove.mutate(id, {
        onSuccess: () => {
          toast('Refeição excluída');
          router.back();
        },
      });
    }
  };
  const nutrientLabel: Record<(typeof NUTRIENTS)[number]['key'], string> = {
    proteinGrams: 'Proteínas (g)',
    carbohydrateGrams: 'Carbos (g)',
    fatGrams: 'Gorduras (g)',
  };

  return (
    <DSScreen
      padding={20}
      gap={16}
      bottomInset={40}
      header={
        <DSStackHeader
          icon="close"
          backLabel="Cancelar"
          onBack={() => router.back()}
          title={id ? 'Editar refeição' : 'Nova refeição'}
          subtitle={formatDate(date)}
          right={<PrimaryButton size="md" title="Salvar" loading={save.isPending} onPress={submit} style={{ paddingHorizontal: 18 }} />}
        />
      }>
      <ChipGroup scroll options={TYPES} value={type} onChange={setType} />
      {error('type') ? <DSText variant="caption" tone="error">{error('type')}</DSText> : null}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <View style={{ flex: 2, minWidth: 0 }}>
          <TextField label="Refeição" value={description} onChangeText={setDescription} placeholder="O que você comeu" error={error('description')} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <TextField
            label="Horário"
            value={time}
            onChangeText={setTime}
            placeholder="HH:MM"
            keyboardType="numbers-and-punctuation"
            error={error('eatenAt')}
            style={{ fontFamily: fontFamily[600] }}
          />
        </View>
      </View>
      <TextField
        label="Calorias (kcal)"
        value={values.energyKcal}
        onChangeText={(t) => setValues((v) => ({ ...v, energyKcal: t }))}
        placeholder="0"
        keyboardType="decimal-pad"
        error={error('energyKcal')}
        style={{ height: 60, fontFamily: fontFamily[800], fontSize: 24, fontVariant: ['tabular-nums'] }}
      />
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {NUTRIENTS.map((n) => (
            <View key={n.key} style={{ flex: 1, minWidth: 0 }}>
              <TextField
                label={nutrientLabel[n.key]}
                value={values[n.key]}
                onChangeText={(t) => setValues((v) => ({ ...v, [n.key]: t }))}
                placeholder="0"
                keyboardType="decimal-pad"
                accessibilityLabel={`${n.label} em gramas`}
                style={{ paddingHorizontal: 14, fontFamily: fontFamily[700], fontVariant: ['tabular-nums'] }}
              />
            </View>
          ))}
        </View>
        {nutrientError ? <DSText variant="caption" tone="error">{nutrientError}</DSText> : null}
      </View>
      <DSText variant="caption" tone="tertiary">Calorias e macronutrientes são opcionais.</DSText>
      {failure ? <DSText variant="caption" tone="error">{failure}</DSText> : null}
      {id ? <SecondaryButton title="Excluir refeição" danger loading={remove.isPending} onPress={onDelete} style={{ marginTop: 8 }} /> : null}
    </DSScreen>
  );
}
