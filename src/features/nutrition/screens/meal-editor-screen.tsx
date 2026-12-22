import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Meal, MealType } from '@/api/types';
import { formatDate, localDate, localDateTimeToIso, parseDecimal, splitLocal, toInput } from '@/lib/format';
import { useToast } from '@/ui';
import { cardSurface, ChipGroup, ds, DSScreen, DSText, Press, PrimaryButton, SecondaryButton, useConfirm, useDS } from '@/ui/inoveo';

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
        <ActivityIndicator color={c.text.secondary} />
      </View>
    );
  }
  return <Editor id={params.id} meal={existing.data} initialDate={params.date} />;
}

function Editor({ id, meal, initialDate }: { id?: string; meal?: Meal; initialDate?: string }) {
  const { c } = useDS();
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
  const fields: { key: NutrientKey; label: string; unit: string }[] = [
    { key: 'energyKcal', label: 'Calorias', unit: 'kcal' },
    { key: 'proteinGrams', label: 'Proteínas', unit: 'g' },
    { key: 'carbohydrateGrams', label: 'Carboidratos', unit: 'g' },
    { key: 'fatGrams', label: 'Gorduras', unit: 'g' },
  ];
  const valueError = fields.map((f) => error(f.key)).find(Boolean);
  const today = date === localDate();

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={28}
      bottomInset={40}
      header={
        <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Press onPress={() => router.back()} accessibilityRole="button" pressedScale={1} style={{ height: 44, justifyContent: 'center', minWidth: 66 }}>
            <DSText variant="option" tone="secondary">
              Cancelar
            </DSText>
          </Press>
          <View style={{ alignItems: 'center' }}>
            <DSText variant="cardTitle" accessibilityRole="header">
              {id ? 'Editar refeição' : 'Nova refeição'}
            </DSText>
            {today ? null : <DSText variant="meta">{formatDate(date)}</DSText>}
          </View>
          <View style={{ width: 66 }} />
        </View>
      }>
      <View style={{ gap: 8 }}>
        <DSText variant="label" tone="secondary">
          O que você comeu
        </DSText>
        <TextInput
          value={description}
          onChangeText={setDescription}
          accessibilityLabel="O que você comeu"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={{ ...ds.type.composerText, ...cardSurface(c), minHeight: 100, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, color: c.text.primary }}
        />
        {error('description') ? (
          <DSText variant="meta" tone="error">
            {error('description')}
          </DSText>
        ) : null}
      </View>

      <View style={{ gap: 8 }}>
        <ChipGroup scroll options={TYPES} value={type} onChange={setType} />
        {error('type') ? (
          <DSText variant="meta" tone="error">
            {error('type')}
          </DSText>
        ) : null}
      </View>

      <View style={{ gap: 6, paddingTop: 4, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <DSText variant="option">Horário</DSText>
          <TextInput
            value={time}
            onChangeText={setTime}
            placeholder="HH:MM"
            placeholderTextColor={c.text.tertiary}
            keyboardType="numbers-and-punctuation"
            accessibilityLabel="Horário"
            style={{ ...ds.type.composerText, ...cardSurface(c), width: 96, height: 44, borderRadius: 12, textAlign: 'center', color: c.text.primary, fontVariant: ['tabular-nums'] }}
          />
        </View>
        {error('eatenAt') ? (
          <DSText variant="meta" tone="error">
            {error('eatenAt')}
          </DSText>
        ) : null}
      </View>

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <DSText variant="sectionTitle">Valores</DSText>
          <DSText variant="meta">Opcional</DSText>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {fields.map((f) => (
            <View key={f.key} style={{ flexBasis: '47%', flexGrow: 1, ...cardSurface(c), borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, gap: 6 }}>
              <DSText variant="meta">{f.label}</DSText>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                <TextInput
                  value={values[f.key]}
                  onChangeText={(t) => setValues((v) => ({ ...v, [f.key]: t }))}
                  placeholder="0"
                  placeholderTextColor={c.text.tertiary}
                  keyboardType="decimal-pad"
                  accessibilityLabel={`${f.label} em ${f.unit === 'g' ? 'gramas' : 'quilocalorias'}`}
                  style={{ ...ds.type.fieldNumber, flex: 1, minWidth: 0, padding: 0, color: c.text.primary, fontVariant: ['tabular-nums'] }}
                />
                <DSText variant="label" tone="primary">
                  {f.unit}
                </DSText>
              </View>
            </View>
          ))}
        </View>
        <DSText variant="meta" tone={valueError ? 'error' : 'secondary'}>
          {valueError ?? 'Use um número, como 450 ou 12,5.'}
        </DSText>
      </View>

      {failure ? (
        <DSText variant="meta" tone="error">
          {failure}
        </DSText>
      ) : null}
      <View style={{ gap: 10 }}>
        <PrimaryButton title="Salvar refeição" loading={save.isPending} loadingTitle="Salvando…" onPress={submit} />
        {id ? <SecondaryButton title="Excluir refeição" danger loading={remove.isPending} onPress={onDelete} /> : null}
      </View>
    </DSScreen>
  );
}
