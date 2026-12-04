import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { useDeleteSession, useFinishSession, useSaveSessionExercises, useSession } from '@/features/training/api';
import { ExercisePicker } from '@/features/training/exercise-picker';
import { ParamFields } from '@/features/training/param-fields';
import { draftFrom, draftKey, nextSet, toRequest, type DraftExercise } from '@/features/training/session-draft';
import { formatDateTime, formatDuration, formatPace } from '@/lib/format';
import { describePlanned, describeSet, performedFields } from '@/lib/recording';
import { Body, Button, Card, Empty, ErrorBanner, Loading, Muted, Row, Screen, Section, TextField, Title } from '@/ui/components';
import { confirm } from '@/ui/confirm';
import { space } from '@/ui/theme';

/** UC-TR-09/10/14: registrar, finalizar, cancelar, consultar, corrigir e excluir uma sessão. */
export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useSession(id);
  const saveExercises = useSaveSessionExercises(id);
  const finish = useFinishSession(id);
  const remove = useDeleteSession();
  const [draft, setDraft] = useState<DraftExercise[]>([]);
  const [notes, setNotes] = useState('');
  const [correcting, setCorrecting] = useState(false);
  const [picking, setPicking] = useState(false);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  const data = session.data;
  // Recarrega o rascunho com o que está no servidor, salvo se houver alterações não enviadas.
  const [synced, setSynced] = useState<typeof data>();
  if (data && data !== synced && !dirty) {
    setSynced(data);
    setDraft(draftFrom(data));
    setNotes(data.notes ?? '');
  }

  if (session.isPending) return <Loading />;
  if (session.isError || !data) return <Screen><ErrorBanner message={session.error?.message} /></Screen>;

  const inProgress = data.status === 'IN_PROGRESS';
  const editing = inProgress || correcting;
  const change = (next: DraftExercise[]) => {
    setDraft(next);
    setDirty(true);
  };
  const updateExercise = (key: number, update: (e: DraftExercise) => DraftExercise) =>
    change(draft.map((e) => (e.key === key ? update(e) : e)));

  /** Envia o rascunho; devolve `false` se houver erro de digitação ou do servidor. */
  const persist = async () => {
    const { body, errors } = toRequest(draft);
    setLocalErrors(errors);
    if (Object.keys(errors).length) return false;
    try {
      await saveExercises.mutateAsync({ notes: notes.trim() || undefined, exercises: body });
      setDirty(false);
      return true;
    } catch {
      return false;
    }
  };

  const onFinish = async () => {
    if (dirty && !(await persist())) return;
    finish.mutate();
  };
  const onCancel = async () => {
    const ok = await confirm(
      inProgress ? 'Cancelar sessão' : 'Excluir sessão',
      inProgress ? 'Os registros desta sessão serão descartados.' : 'A sessão será removida do histórico.',
      inProgress ? 'Cancelar sessão' : 'Excluir',
    );
    if (ok) remove.mutate(id, { onSuccess: () => router.back() });
  };
  const onSaveCorrection = async () => {
    if (await persist()) setCorrecting(false);
  };

  const error = (path: string) => localErrors[path] ?? fieldError(saveExercises.error, path);

  return (
    <Screen>
      <Stack.Screen options={{ title: inProgress ? 'Sessão em andamento' : 'Sessão' }} />
      <Title>{data.workoutName ?? 'Treino livre'}</Title>
      <Muted>
        {data.planName ? `${data.planName} · ` : ''}
        {inProgress
          ? `Iniciada às ${formatDateTime(data.startedAt)}`
          : `${formatDateTime(data.startedAt)} · ${formatDuration(data.durationSeconds)}`}
        {data.correctedAt ? ` · corrigida em ${formatDateTime(data.correctedAt)}` : ''}
      </Muted>

      {draft.length === 0 ? <Empty>{editing ? 'Adicione o primeiro exercício.' : 'Nenhum exercício registrado.'}</Empty> : null}
      {draft.map((exercise, i) => (
        <Section key={exercise.key} title={exercise.exerciseName}>
          <Card>
            {exercise.planned && describePlanned(exercise.planned) ? (
              <Muted>Planejado: {describePlanned(exercise.planned)}</Muted>
            ) : null}
            {editing ? (
              <>
                {exercise.sets.map((set, j) => (
                  <View key={set.key} style={{ gap: space.xs }}>
                    <Row>
                      <Body style={{ fontWeight: '600' }}>Série {j + 1}</Body>
                      <Button
                        title="Remover série"
                        variant="link"
                        onPress={() => updateExercise(exercise.key, (e) => ({ ...e, sets: e.sets.filter((s) => s.key !== set.key) }))}
                      />
                    </Row>
                    <ParamFields
                      specs={performedFields(exercise.recordingType)}
                      values={set.values}
                      onChange={(values) =>
                        updateExercise(exercise.key, (e) => ({
                          ...e,
                          sets: e.sets.map((s) => (s.key === set.key ? { ...s, values } : s)),
                        }))
                      }
                      errorOf={(field) => error(`exercises[${i}].sets[${j}].${field}`)}
                    />
                  </View>
                ))}
                <ErrorBanner message={error(`exercises[${i}].exerciseId`)} />
                <Row>
                  <Button
                    title="Adicionar série"
                    variant="secondary"
                    onPress={() => updateExercise(exercise.key, (e) => ({ ...e, sets: [...e.sets, nextSet(e)] }))}
                  />
                  <Button title="Remover exercício" variant="link" onPress={() => change(draft.filter((e) => e.key !== exercise.key))} />
                </Row>
              </>
            ) : (
              (data.exercises?.[i]?.sets ?? []).map((set, j) => (
                <Body key={j}>
                  {j + 1}. {describeSet(set)}
                  {set.paceSecondsPerKm ? ` · ritmo ${formatPace(set.paceSecondsPerKm)}` : ''}
                </Body>
              ))
            )}
          </Card>
        </Section>
      ))}

      {editing ? (
        <>
          <Button title="Adicionar exercício" variant="secondary" onPress={() => setPicking(true)} />
          <TextField label="Observações (opcional)" value={notes} onChangeText={(t) => { setNotes(t); setDirty(true); }} multiline error={error('notes')} />
        </>
      ) : data.notes ? (
        <Muted>Observações: {data.notes}</Muted>
      ) : null}

      <ErrorBanner
        message={
          Object.keys(localErrors).length
            ? 'Corrija os campos destacados.'
            : bannerMessage(saveExercises.error, []) ?? finish.error?.message ?? remove.error?.message
        }
      />

      {inProgress ? (
        <>
          <Button title="Salvar registros" variant="secondary" onPress={persist} loading={saveExercises.isPending} disabled={!dirty} />
          <Button title="Finalizar sessão" onPress={onFinish} loading={finish.isPending} />
          <Button title="Cancelar sessão" variant="link" onPress={onCancel} />
        </>
      ) : correcting ? (
        <>
          <Button title="Salvar correção" onPress={onSaveCorrection} loading={saveExercises.isPending} />
          <Button
            title="Descartar alterações"
            variant="link"
            onPress={() => {
              setCorrecting(false);
              setDirty(false);
              setLocalErrors({});
            }}
          />
        </>
      ) : (
        <>
          <Button title="Corrigir registros" variant="secondary" onPress={() => setCorrecting(true)} />
          <Button title="Excluir sessão" variant="link" onPress={onCancel} />
        </>
      )}

      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(exercise) => {
          change([
            ...draft,
            { key: draftKey(), exerciseId: exercise.id, exerciseName: exercise.name, recordingType: exercise.recordingType, sets: [] },
          ]);
          setPicking(false);
        }}
      />
    </Screen>
  );
}
