import { router } from 'expo-router';
import { useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import { useDailyMeals, useDeleteRecovery, useRecoveryOf, useSaveRecovery } from '@/features/diary/api';
import { formatDate, formatNumber, formatTime, localDate, parseDecimal, toInput } from '@/lib/format';
import { label, MEAL_TYPE, SCALE } from '@/lib/labels';
import { Body, Button, Card, Choice, Empty, ErrorBanner, Muted, Row, Screen, Section, TextField } from '@/ui/components';
import { confirm } from '@/ui/confirm';

const REST_OPTIONS = [
  { value: 'yes', label: 'Dia de descanso' },
  { value: 'no', label: 'Dia de treino/atividade' },
  { value: '', label: 'Não informar' },
] as const;

export default function DiaryTab() {
  const [offset, setOffset] = useState(0);
  const date = localDate(offset);
  const isToday = offset === 0;

  return (
    <Screen>
      <Row>
        <Button title="◀ Dia anterior" variant="link" onPress={() => setOffset((o) => o - 1)} />
        <Body style={{ fontWeight: '600' }}>{isToday ? 'Hoje' : formatDate(date)}</Body>
        <Button title="Próximo dia ▶" variant="link" onPress={() => setOffset((o) => o + 1)} disabled={isToday} />
      </Row>
      <Meals date={date} />
      <Recovery key={date} date={date} />
    </Screen>
  );
}

/** UC-NU-02/03: refeições do dia e soma do que foi informado (sem metas — RN-NU-03). */
function Meals({ date }: { date: string }) {
  const daily = useDailyMeals(date);
  const d = daily.data;
  const totals = [
    { name: 'Energia', total: d?.energyKcal },
    { name: 'Proteínas', total: d?.proteinGrams },
    { name: 'Carboidratos', total: d?.carbohydrateGrams },
    { name: 'Gorduras', total: d?.fatGrams },
  ];
  return (
    <Section title="Refeições" action={<Button title="Adicionar" variant="link" onPress={() => router.push(`/meal/edit?date=${date}`)} />}>
      <ErrorBanner message={daily.error?.message} />
      {d?.meals?.length ? (
        <>
          <Card>
            {totals.map(({ name, total }) => (
              <Body key={name}>
                {name}: {total?.total !== undefined ? `${formatNumber(total.total)} ${total.unit}` : '—'}
                {total?.mealsWithoutValue ? <Muted>  ({total.mealsWithoutValue} sem valor)</Muted> : null}
              </Body>
            ))}
          </Card>
          {d.meals.map((meal) => (
            <Card key={meal.id} onPress={() => router.push(`/meal/edit?id=${meal.id}`)} label={`Editar ${label(MEAL_TYPE, meal.type)}`}>
              <Body style={{ fontWeight: '600' }}>
                {label(MEAL_TYPE, meal.type)} · {formatTime(meal.eatenAt)}
              </Body>
              <Muted>{meal.description}</Muted>
              {meal.energyKcal !== undefined ? <Muted>{formatNumber(meal.energyKcal)} kcal</Muted> : null}
            </Card>
          ))}
        </>
      ) : daily.isSuccess ? (
        <Empty>Nenhuma refeição registrada neste dia.</Empty>
      ) : null}
    </Section>
  );
}

/** UC-RC-01/03: registro de recuperação do dia (um por data). */
function Recovery({ date }: { date: string }) {
  const record = useRecoveryOf(date);
  const save = useSaveRecovery(record.data?.id);
  const remove = useDeleteRecovery();
  const [sleepHours, setSleepHours] = useState('');
  const [sleepQuality, setSleepQuality] = useState<number | undefined>();
  const [recoveryPerception, setPerception] = useState<number | undefined>();
  const [restDay, setRestDay] = useState<'yes' | 'no' | ''>('');
  const [notes, setNotes] = useState('');
  const [localError, setLocalError] = useState<string>();

  // Preenche o formulário com o registro do dia sempre que ele muda no servidor (sem effect).
  const [synced, setSynced] = useState<typeof record.data>();
  if (record.data !== synced) {
    const r = record.data;
    setSynced(r);
    setSleepHours(toInput(r?.sleepHours));
    setSleepQuality(r?.sleepQuality);
    setPerception(r?.recoveryPerception);
    setRestDay(r?.restDay === undefined ? '' : r.restDay ? 'yes' : 'no');
    setNotes(r?.notes ?? '');
  }

  const submit = () => {
    const hours = parseDecimal(sleepHours);
    if (hours.invalid) {
      setLocalError('Informe as horas como número, como 7 ou 7,5.');
      return;
    }
    setLocalError(undefined);
    save.mutate({
      date,
      sleepHours: hours.value,
      sleepQuality,
      recoveryPerception,
      restDay: restDay === '' ? undefined : restDay === 'yes',
      notes: notes.trim() || undefined,
    });
  };
  const fields = ['sleepHours', 'sleepQuality', 'recoveryPerception', 'notes', 'date'];

  return (
    <Section title="Recuperação">
      <Card>
        <TextField
          label="Horas de sono"
          value={sleepHours}
          onChangeText={setSleepHours}
          keyboardType="decimal-pad"
          error={localError ?? fieldError(save.error, 'sleepHours')}
        />
        <Choice label="Qualidade do sono" options={SCALE} value={sleepQuality} onChange={setSleepQuality} error={fieldError(save.error, 'sleepQuality')} />
        <Choice label="Como você se sente recuperado(a)" options={SCALE} value={recoveryPerception} onChange={setPerception} error={fieldError(save.error, 'recoveryPerception')} />
        <Choice label="Tipo de dia" options={REST_OPTIONS} value={restDay} onChange={setRestDay} />
        <TextField label="Observações (opcional)" value={notes} onChangeText={setNotes} multiline error={fieldError(save.error, 'notes')} />
        <Muted>Escala própria do app (1 a 5), sem avaliação clínica.</Muted>
        <ErrorBanner message={bannerMessage(save.error, fields) ?? record.error?.message ?? remove.error?.message} />
        <Button title={record.data ? 'Salvar alterações' : 'Registrar o dia'} onPress={submit} loading={save.isPending} />
        {record.data ? (
          <Button
            title="Excluir registro do dia"
            variant="link"
            onPress={async () => (await confirm('Excluir registro', 'O registro de recuperação deste dia será apagado.', 'Excluir')) && remove.mutate(record.data!.id!)}
          />
        ) : null}
      </Card>
    </Section>
  );
}
