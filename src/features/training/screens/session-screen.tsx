import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { formatDateTime, formatDuration, formatPace } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { useNow } from '@/lib/use-now';
import {
  Button,
  Card,
  confirm,
  FieldError,
  H1,
  Loading,
  Muted,
  Screen,
  Sheet,
  SheetTitle,
  StackHeader,
  T,
  TextButton,
  TextField,
  useColors,
  useToast,
} from '@/ui';

import { useDeleteSession, useFinishSession, useLastPerformances, useSaveSessionExercises, useSession } from '../api';
import { CatalogSheet } from '../components/catalog-sheet';
import { ExerciseCard } from '../components/exercise-card';
import { describeSet, performedFields } from '../model/recording';
import {
  applyLast,
  canComplete,
  clock,
  draftFrom,
  draftKey,
  draftProgress,
  nextSet,
  plannedSets,
  progressText,
  recordNames,
  toRequest,
  type DraftExercise,
  type DraftSet,
} from '../model/session-draft';

/** UC-TR-09/10/14: registrar, finalizar e descartar a sessão; consultar, corrigir e excluir a concluída. */
export function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useSession(id);
  const data = session.data;
  if (session.isPending) return <Loading />;
  if (session.isError || !data) {
    return (
      <Screen header={<StackHeader title="Sessão" onBack={() => router.back()} />}>
        <FieldError message={session.error?.message ?? 'Sessão não encontrada.'} />
      </Screen>
    );
  }
  return data.status === 'IN_PROGRESS' ? <Recording id={id} /> : <Completed id={id} />;
}

/** Edição do rascunho comum às duas telas, com os erros no caminho do servidor. */
function useDraft(id: string) {
  const save = useSaveSessionExercises(id);
  const [draft, setDraft] = useState<DraftExercise[]>([]);
  const [notes, setNotes] = useState('');
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  /** Envia o rascunho; `false` se houver erro de digitação ou do servidor. */
  const persist = async (next: DraftExercise[], nextNotes: string) => {
    const { body, errors } = toRequest(next);
    setLocalErrors(errors);
    if (Object.keys(errors).length) return false;
    try {
      await save.mutateAsync({ notes: nextNotes.trim() || undefined, exercises: body });
      return true;
    } catch {
      return false;
    }
  };

  const errorOf = (exerciseIndex: number, exercise: DraftExercise) => (setIndex: number) => {
    const prefix = `exercises[${exerciseIndex}].sets[${setIndex}]`;
    for (const f of performedFields(exercise.recordingType)) {
      const message = localErrors[`${prefix}.${f.key}`] ?? fieldError(save.error, `${prefix}.${f.key}`);
      if (message) return message;
    }
    return fieldError(save.error, prefix);
  };

  const banner = Object.keys(localErrors).length ? 'Corrija os valores destacados.' : bannerMessage(save.error, []);
  return { draft, setDraft, notes, setNotes, persist, errorOf, banner, saving: save.isPending };
}

function Recording({ id }: { id: string }) {
  const c = useColors();
  const toast = useToast();
  const data = useSession(id).data!;
  const finish = useFinishSession(id);
  const discard = useDeleteSession();
  const { draft, setDraft, notes, setNotes, persist, errorOf, banner } = useDraft(id);
  const [syncedId, setSyncedId] = useState<string>();
  const [picking, setPicking] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [restUntil, setRestUntil] = useState<number | null>(null);
  const now = useNow(1000);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [lastSent, setLastSent] = useState('');

  // Carrega o rascunho uma vez: depois o aparelho é a fonte (as séries não marcadas não existem no servidor).
  if (data.id !== syncedId) {
    setSyncedId(data.id);
    const initial = draftFrom(data);
    setDraft(initial);
    setNotes(data.notes ?? '');
    setLastSent(JSON.stringify(toRequest(initial).body) + (data.notes ?? ''));
  }

  // Última vez (UC-TR-15): chega depois do rascunho e preenche as séries ainda intocadas, uma vez por exercício.
  const last = useLastPerformances(draft.map((e) => e.exerciseId));
  useEffect(() => {
    if (!last.data) return;
    const byId = new Map(last.data.map((l) => [l.exerciseId, l]));
    setDraft((d) => d.map((e) => (!e.lastApplied && byId.has(e.exerciseId) ? applyLast(e, byId.get(e.exerciseId)) : e)));
  }, [last.data, setDraft]);

  // Fim do descanso: vibra e some.
  useEffect(() => {
    if (restUntil === null) return;
    const t = setTimeout(() => {
      haptics.done();
      setRestUntil(null);
    }, Math.max(0, restUntil - Date.now()));
    return () => clearTimeout(t);
  }, [restUntil]);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Salva sozinho, pouco depois de cada mudança no que vai para o servidor. */
  const commit = (next: DraftExercise[], nextNotes = notes) => {
    setDraft(next);
    clearTimeout(timer.current);
    const signature = JSON.stringify(toRequest(next).body) + nextNotes;
    if (signature === lastSent) return;
    timer.current = setTimeout(async () => {
      if (await persist(next, nextNotes)) setLastSent(signature);
    }, 700);
  };
  const updateExercise = (key: number, update: (e: DraftExercise) => DraftExercise) =>
    commit(draft.map((e) => (e.key === key ? update(e) : e)));
  const updateSet = (exercise: DraftExercise, set: DraftSet) =>
    updateExercise(exercise.key, (e) => ({ ...e, sets: e.sets.map((s) => (s.key === set.key ? set : s)) }));

  const [hint, setHint] = useState<string>();
  const toggle = (exercise: DraftExercise, set: DraftSet) => {
    if (!set.done && !canComplete(exercise, set)) {
      setHint(`Preencha os valores da série de ${exercise.exerciseName} para marcá-la.`);
      return;
    }
    setHint(undefined);
    updateSet(exercise, { ...set, done: !set.done });
    if (!set.done) {
      haptics.tap();
      const rest = exercise.planned?.restSeconds;
      if (rest) setRestUntil(now + rest * 1000);
    }
  };

  const onFinish = async () => {
    clearTimeout(timer.current);
    if (!(await persist(draft, notes))) {
      setFinishing(false);
      return;
    }
    finish.mutate(undefined, {
      onSuccess: (finished) => {
        const records = recordNames(finished);
        if (records.length) haptics.done();
        toast(records.length ? `Sessão registrada · novo recorde: ${records.join(', ')}` : 'Sessão registrada');
        router.replace('/training');
      },
    });
  };
  const onDiscard = async () => {
    setFinishing(false);
    const ok = await confirm('Descartar sessão', 'Os registros desta sessão serão apagados.', 'Descartar');
    if (ok) {
      clearTimeout(timer.current);
      discard.mutate(id, { onSuccess: () => router.replace('/training') });
    }
  };

  const elapsed = data.startedAt ? (now - new Date(data.startedAt).getTime()) / 1000 : 0;
  const pending = draft.reduce((n, e) => n + e.sets.filter((s) => !s.done).length, 0);
  const restLeft = restUntil === null ? 0 : Math.max(0, Math.ceil((restUntil - now) / 1000));

  return (
    <Screen
      padding={16}
      gap={12}
      header={
        <StackHeader title="Registro da sessão" onBack={() => router.back()} action="Finalizar" onAction={() => setFinishing(true)}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 14 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <H1 size={22} numberOfLines={2}>{data.workoutName ?? 'Treino livre'}</H1>
              <Muted size={14}>{progressText(draftProgress(draft))}</Muted>
            </View>
            <T variant="timer" numeric accessibilityLabel={`Tempo de sessão ${clock(elapsed)}`}>{clock(elapsed)}</T>
          </View>
        </StackHeader>
      }>
      {restUntil !== null ? (
        <View
          accessibilityRole="timer"
          style={{ backgroundColor: c.accent, borderRadius: 24, paddingVertical: 10, paddingLeft: 16, paddingRight: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <T variant="eyebrow" weight="bold" style={{ color: c.onAccent }}>Descanso</T>
            <T variant="stat" numeric style={{ color: c.onAccent }}>{clock(restLeft)}</T>
          </View>
          <Button
            title="+15 s"
            height="sm"
            accessibilityLabel="Mais 15 segundos de descanso"
            onPress={() => setRestUntil((t) => (t ?? Date.now()) + 15_000)}
            style={{ height: 44, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: c.onAccent, paddingHorizontal: 12 }}
          />
          <Button
            title="Pular"
            height="sm"
            variant="secondary"
            accessibilityLabel="Pular descanso"
            onPress={() => setRestUntil(null)}
            style={{ height: 44, backgroundColor: c.onAccent, paddingHorizontal: 14 }}
          />
        </View>
      ) : null}

      {draft.length === 0 ? (
        <Muted style={{ margin: 4 }}>Nenhum exercício ainda. Adicione exercícios do catálogo para registrar as séries.</Muted>
      ) : null}
      {draft.map((exercise, i) => (
        <ExerciseCard
          key={exercise.key}
          exercise={exercise}
          onChange={(set) => updateSet(exercise, set)}
          onToggle={(set) => toggle(exercise, set)}
          onAddSet={() => updateExercise(exercise.key, (e) => ({ ...e, sets: [...e.sets, nextSet(e)] }))}
          onRemove={async () => {
            const done = exercise.sets.filter((s) => s.done).length;
            if (done && !(await confirm('Remover exercício', `As ${done} séries registradas de ${exercise.exerciseName} serão apagadas.`, 'Remover'))) return;
            commit(draft.filter((e) => e.key !== exercise.key));
          }}
          errorOf={errorOf(i, exercise)}
        />
      ))}
      <FieldError message={hint ?? banner ?? finish.error?.message ?? discard.error?.message} />

      <View style={{ gap: 10, paddingTop: 4 }}>
        <Button title="+ Adicionar exercício" variant="dashed" onPress={() => setPicking(true)} />
        <TextField
          label="Observações (opcional)"
          value={notes}
          onChangeText={(t) => {
            setNotes(t);
            commit(draft, t);
          }}
          multiline
        />
        <Button title="Finalizar sessão" height="lg" onPress={() => setFinishing(true)} />
      </View>

      <CatalogSheet
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setPicking(false);
          const exercise: DraftExercise = { key: draftKey(), exerciseId: picked.id, exerciseName: picked.name, recordingType: picked.recordingType, sets: [] };
          commit([...draft, { ...exercise, sets: plannedSets(exercise) }]);
        }}
      />

      <Sheet visible={finishing} onClose={() => setFinishing(false)} title="Finalizar sessão">
        <SheetTitle>Finalizar sessão?</SheetTitle>
        <Muted>
          {progressText(draftProgress(draft))} · {clock(elapsed)}
          {pending ? `. ${pending} ${pending === 1 ? 'série não marcada não será registrada' : 'séries não marcadas não serão registradas'}.` : '.'}
        </Muted>
        <Button title="Finalizar e registrar" onPress={onFinish} loading={finish.isPending} />
        <Button title="Continuar treinando" variant="secondary" onPress={() => setFinishing(false)} />
        <Button title="Descartar sessão" variant="danger" onPress={onDiscard} />
      </Sheet>
    </Screen>
  );
}

function Completed({ id }: { id: string }) {
  const toast = useToast();
  const data = useSession(id).data!;
  const remove = useDeleteSession();
  const { draft, setDraft, notes, setNotes, persist, errorOf, banner, saving } = useDraft(id);
  const [correcting, setCorrecting] = useState(false);
  const [picking, setPicking] = useState(false);

  const startCorrection = () => {
    setDraft(draftFrom(data));
    setNotes(data.notes ?? '');
    setCorrecting(true);
  };
  const update = (key: number, change: (e: DraftExercise) => DraftExercise) =>
    setDraft(draft.map((e) => (e.key === key ? change(e) : e)));
  const onDelete = async () => {
    if (await confirm('Excluir sessão', 'A sessão será removida do histórico.', 'Excluir')) {
      remove.mutate(id, { onSuccess: () => router.back() });
    }
  };

  const meta = [data.planName, formatDateTime(data.startedAt), formatDuration(data.durationSeconds)].filter(Boolean).join(' · ');

  return (
    <Screen
      padding={16}
      gap={12}
      header={
        correcting ? (
          <StackHeader title="Corrigir sessão" back="‹ Cancelar" onBack={() => setCorrecting(false)} action="Salvar" onAction={async () => {
            if (await persist(draft, notes)) {
              setCorrecting(false);
              toast('Sessão corrigida');
            }
          }} />
        ) : (
          <StackHeader title="Sessão" onBack={() => router.back()} />
        )
      }>
      <View style={{ gap: 4, paddingHorizontal: 4 }}>
        <H1 size={26}>{data.workoutName ?? 'Treino livre'}</H1>
        <Muted>{meta}{data.correctedAt ? ` · corrigida em ${formatDateTime(data.correctedAt)}` : ''}</Muted>
      </View>

      {correcting ? (
        <>
          {draft.map((exercise, i) => (
            <ExerciseCard
              key={exercise.key}
              exercise={exercise}
              onChange={(set) => update(exercise.key, (e) => ({ ...e, sets: e.sets.map((s) => (s.key === set.key ? set : s)) }))}
              onToggle={(set) => update(exercise.key, (e) => ({ ...e, sets: e.sets.map((s) => (s.key === set.key ? { ...s, done: !s.done } : s)) }))}
              onAddSet={() => update(exercise.key, (e) => ({ ...e, sets: [...e.sets, { ...nextSet(e), done: true }] }))}
              onRemove={() => setDraft(draft.filter((e) => e.key !== exercise.key))}
              errorOf={errorOf(i, exercise)}
            />
          ))}
          <Button title="+ Adicionar exercício" variant="dashed" onPress={() => setPicking(true)} />
          <TextField label="Observações (opcional)" value={notes} onChangeText={setNotes} multiline />
          <FieldError message={banner} />
          <Button
            title="Salvar correção"
            loading={saving}
            onPress={async () => {
              if (await persist(draft, notes)) {
                setCorrecting(false);
                toast('Sessão corrigida');
              }
            }}
          />
          <CatalogSheet
            visible={picking}
            onClose={() => setPicking(false)}
            onPick={(picked) => {
              setPicking(false);
              const exercise: DraftExercise = { key: draftKey(), exerciseId: picked.id, exerciseName: picked.name, recordingType: picked.recordingType, sets: [] };
              setDraft([...draft, { ...exercise, sets: [{ ...nextSet(exercise), done: true }] }]);
            }}
          />
        </>
      ) : (
        <>
          {(data.exercises ?? []).length === 0 ? <Muted>Nenhum exercício registrado.</Muted> : null}
          {(data.exercises ?? []).map((exercise, i) => (
            <Card key={`${exercise.exerciseId}-${i}`} padding={16}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T weight="bold" size={17}>{exercise.exerciseName}</T>
                  {exercise.personalRecord ? (
                    <T variant="small" weight="bold" color="accentInk">Recorde pessoal</T>
                  ) : null}
                </View>
                {exercise.exerciseId ? (
                  <TextButton
                    title="Evolução ›"
                    accessibilityLabel={`Evolução de ${exercise.exerciseName}`}
                    onPress={() => router.push(`/exercise/${exercise.exerciseId}`)}
                  />
                ) : null}
              </View>
              {(exercise.sets ?? []).length === 0 ? <Muted>Sem séries registradas.</Muted> : null}
              {(exercise.sets ?? []).map((set, j) => (
                <T key={j} variant="bodySm" numeric>
                  {j + 1}. {describeSet(set)}
                  {set.paceSecondsPerKm ? ` · ritmo ${formatPace(set.paceSecondsPerKm)}` : ''}
                </T>
              ))}
            </Card>
          ))}
          {data.notes ? <Muted>Observações: {data.notes}</Muted> : null}
          <FieldError message={remove.error?.message} />
          <Button title="Corrigir registros" variant="secondary" onPress={startCorrection} />
          <Button title="Excluir sessão" variant="danger" onPress={onDelete} loading={remove.isPending} />
        </>
      )}
    </Screen>
  );
}
