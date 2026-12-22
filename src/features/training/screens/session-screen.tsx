import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { SetInput } from '@/api/types';
import { formatDateTime, formatLongDay, formatNumber, splitWorkoutName } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { useNow } from '@/lib/use-now';
import { useToast } from '@/ui';
import {
  BottomSheet,
  DSScreen,
  DSStackHeader,
  DSText,
  ds,
  EmptyState,
  Icon,
  Press,
  PrimaryButton,
  SecondaryButton,
  TextField,
  useConfirm,
  useDS,
  useWideLayout,
} from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

import { useDeleteSession, useFinishSession, useLastPerformances, useSaveSessionExercises, useSession } from '../api';
import { CatalogSheet } from '../components/catalog-sheet';
import { ExerciseCard } from '../components/exercise-card';
import { DayNutrition, ExerciseSets, SummaryRow } from '../components/session-summary-parts';
import { FocusExercise, RestCapsule, SessionClock, SessionProgress, SessionTopBar, SessionTopBarWide, UpNext } from '../components/focus-parts';
import { focusIndex, nextPendingIndex } from '../model/focus';
import { performedFields, volumeOf } from '../model/recording';
import { summaryCells } from '../model/session-summary';
import {
  applyLast,
  canComplete,
  clock,
  draftFrom,
  draftKey,
  nextSet,
  plannedSets,
  recordNames,
  toRequest,
  type DraftExercise,
  type DraftSet,
} from '../model/session-draft';

/**
 * UC-TR-09/10/14: registrar, finalizar e descartar a sessão; consultar, corrigir e excluir a concluída. Hierarquia do
 * ADR 0004 do app: o resumo do topo é o card de destaque; o verde fica com "Finalizar" e com o descanso em curso.
 */
export function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useDS();
  const session = useSession(id);
  const data = session.data;
  if (session.isPending) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background.primary, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={c.brand.primary} />
      </View>
    );
  }
  if (session.isError || !data) {
    return (
      <DSScreen padding={ds.layout.screenMargin} header={<DSStackHeader onBack={() => router.back()} title="Sessão" />}>
        <DSText variant="text" tone="error">
          {session.error?.message ?? 'Sessão não encontrada.'}
        </DSText>
      </DSScreen>
    );
  }
  return data.status === 'IN_PROGRESS' ? <Recording id={id} /> : <Completed id={id} />;
}

/** Séries marcadas e volume do rascunho (só as marcadas contam, como no servidor). */
function totals(draft: DraftExercise[]) {
  const all = draft.flatMap((e) => e.sets);
  const done = toRequest(draft).body.flatMap((e) => e.sets as SetInput[]);
  return { done: all.filter((s) => s.done).length, total: all.length, volume: volumeOf(done) };
}

/** Resumo da sessão concluída (ADR 0005 do app): Tempo · Séries · Volume em numerais leves, sem placa, separados por fio. */
function StatsCard({ time, sets, volume }: { time: string; sets: string; volume: string }) {
  const { c } = useDS();
  const cell = (value: string, label: string, first?: boolean) => (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={{ flex: 1, paddingHorizontal: 12, gap: 4, borderLeftWidth: first ? 0 : 1, borderLeftColor: c.border.subtle }}>
      <DSText variant="numberMedium" numeric>
        {value}
      </DSText>
      <DSText variant="meta">{label}</DSText>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', marginHorizontal: -12, paddingVertical: ds.spacing.sm }}>
      {cell(time, 'Tempo', true)}
      {cell(sets, 'Séries')}
      {cell(volume, 'Volume')}
    </View>
  );
}

/** "Adicionar exercício": botão secundário de largura total (antes tracejado; ADR 0004 do app). */
function AddExerciseButton({ onPress }: { onPress: () => void }) {
  return <SecondaryButton title="Adicionar exercício" icon="add" onPress={onPress} />;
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
  const { c } = useDS();
  const wide = useWideLayout();
  const toast = useToast();
  const confirm = useConfirm();
  const data = useSession(id).data!;
  const finish = useFinishSession(id);
  const discard = useDeleteSession();
  const { draft, setDraft, notes, setNotes, persist, errorOf, banner } = useDraft(id);
  const [syncedId, setSyncedId] = useState<string>();
  const [picking, setPicking] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);
  const now = useNow(1000);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [lastSent, setLastSent] = useState('');
  const [focusKey, setFocusKey] = useState<number>();
  const [selectedSet, setSelectedSet] = useState<number>();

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
    if (rest === null) return;
    const t = setTimeout(() => {
      haptics.done();
      setRest(null);
    }, Math.max(0, rest.until - Date.now()));
    return () => clearTimeout(t);
  }, [rest]);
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
      const seconds = exercise.planned?.restSeconds;
      if (seconds) setRest({ until: now + seconds * 1000, total: seconds * 1000 });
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
    const ok = await confirm('Descartar sessão?', 'Os registros desta sessão serão apagados. Não dá para desfazer.', 'Descartar', { danger: true });
    if (ok) {
      clearTimeout(timer.current);
      discard.mutate(id, { onSuccess: () => router.replace('/training') });
    }
  };

  const elapsed = clock(data.startedAt ? (now - new Date(data.startedAt).getTime()) / 1000 : 0);
  const t = totals(draft);
  const restLeft = rest === null ? 0 : Math.max(0, Math.ceil((rest.until - now) / 1000));
  const error = hint ?? banner ?? finish.error?.message ?? discard.error?.message;

  const focus = focusIndex(draft, focusKey);
  const focused = focus >= 0 ? draft[focus] : undefined;
  const next = focus >= 0 ? nextPendingIndex(draft, focus) : -1;
  // Erros do servidor e de digitação apontam para as séries marcadas (as únicas enviadas).
  const focusedError = focused
    ? focused.sets
        .filter((s) => s.done)
        .map((_, j) => errorOf(focus, focused)(j))
        .find(Boolean)
    : undefined;
  const removeExercise = async (exercise: DraftExercise) => {
    const done = exercise.sets.filter((s) => s.done).length;
    const ok = await confirm(
      'Remover exercício?',
      done ? `${exercise.exerciseName} e suas ${done} séries registradas saem desta sessão.` : `${exercise.exerciseName} sai desta sessão.`,
      'Remover',
      { danger: true },
    );
    if (ok) {
      setFocusKey(undefined);
      commit(draft.filter((e) => e.key !== exercise.key));
    }
  };

  // Os blocos são os mesmos nos dois layouts; só muda onde cada um fica.
  const plate = (
    <>
      {focused ? (
        <FocusExercise
          exercise={focused}
          position={`Exercício ${focus + 1} de ${draft.length}`}
          selectedSet={selectedSet}
          nextName={next >= 0 ? draft[next].exerciseName : undefined}
          error={focusedError ?? error}
          onSelectSet={setSelectedSet}
          onChange={(set) => updateSet(focused, set)}
          onToggle={(set) => {
            setSelectedSet(undefined);
            toggle(focused, set);
          }}
          onAddSet={() => updateExercise(focused.key, (e) => ({ ...e, sets: [...e.sets, nextSet(e)] }))}
          onRemove={() => removeExercise(focused)}
          onNext={() => {
            setSelectedSet(undefined);
            setFocusKey(draft[next].key);
          }}
          onFinish={() => setFinishing(true)}
        />
      ) : (
        <EmptyState icon="fitness-center" iconColor={c.data.training} title="Sessão sem exercícios" message="Adicione o primeiro para começar a registrar as séries." />
      )}
      {!focused && error ? (
        <DSText variant="meta" tone="error">
          {error}
        </DSText>
      ) : null}
    </>
  );
  const sequence = (
      <View>
        {draft.length > 1 ? (
          <DSText variant="sectionTitle" accessibilityRole="header" style={{ paddingBottom: ds.spacing.xs }}>
            Na sequência
          </DSText>
        ) : null}
        <UpNext
          draft={draft}
          focus={focus}
          next={next}
          onFocus={(key) => {
            setSelectedSet(undefined);
            setFocusKey(key);
          }}
        />
        <Press
          onPress={() => setPicking(true)}
          accessibilityRole="button"
          style={{ marginTop: 14, alignSelf: 'flex-start', height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="add" size={18} color={c.text.primary} />
          <DSText variant="value">Adicionar exercício</DSText>
        </Press>
      </View>
  );
  const notesField = (
      <TextField
        label="Observações (opcional)"
        value={notes}
        onChangeText={(text) => {
          setNotes(text);
          commit(draft, text);
        }}
        multiline
      />
  );
  const sheets = (
    <>
      <CatalogSheet
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setPicking(false);
          const exercise: DraftExercise = { key: draftKey(), exerciseId: picked.id, exerciseName: picked.name, recordingType: picked.recordingType, sets: [] };
          commit([...draft, { ...exercise, sets: plannedSets(exercise) }]);
          setSelectedSet(undefined);
          setFocusKey(exercise.key);
        }}
      />

      <BottomSheet visible={finishing} onClose={() => setFinishing(false)} title="Finalizar sessão?">
        <View style={{ gap: ds.spacing.lg }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ds.spacing.md }}>
            {[
              ['Duração', elapsed],
              ['Volume', `${formatNumber(t.volume)} kg`],
              ['Séries feitas', String(t.done)],
              ['Exercícios', String(draft.length)],
            ].map(([label, value]) => (
              <View
                key={label}
                accessible
                accessibilityLabel={`${label}: ${value}`}
                style={{ flexBasis: '45%', flexGrow: 1, backgroundColor: c.layer.raised, borderRadius: radius.control, padding: ds.spacing.lg }}>
                <DSText variant="meta">{label}</DSText>
                <DSText variant="numberMedium" numeric style={{ marginTop: ds.spacing.xs }}>
                  {value}
                </DSText>
              </View>
            ))}
          </View>
          <DSText variant="meta">Séries não marcadas não são salvas.</DSText>
          <PrimaryButton size="sheet" title="Finalizar e salvar" loading={finish.isPending} loadingTitle="Salvando…" onPress={onFinish} />
          <Press onPress={onDiscard} accessibilityRole="button" accessibilityLabel="Descartar sessão" pressedScale={1} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <DSText variant="text" tone="error">
              Descartar sessão
            </DSText>
          </Press>
        </View>
      </BottomSheet>
    </>
  );
  const skipRest = () => setRest(null);
  const addRest = () => setRest((r) => (r ? { until: r.until + 15_000, total: r.total + 15_000 } : r));
  const progress = <SessionProgress name={data.workoutName ?? 'Treino livre'} draft={draft} focus={focus} />;

  if (wide) {
    return (
      <DSScreen
        padding={ds.wide.margin}
        gap={32}
        bottomInset={56}
        maxWidth={ds.wide.content}
        header={
          <SessionTopBarWide name={data.workoutName ?? 'Treino livre'} onMinimize={() => router.back()} onFinish={() => setFinishing(true)} />
        }>
        <View style={{ paddingTop: ds.spacing.md }}>{progress}</View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 32 }}>
          <View style={{ flex: 1, minWidth: 0, gap: ds.spacing.xl }}>
            {plate}
            {notesField}
          </View>
          <View style={{ width: 380, gap: 28 }}>
            <SessionClock
              elapsed={elapsed}
              rest={rest ? clock(restLeft) : null}
              restSeconds={focused?.planned?.restSeconds ?? undefined}
              onSkip={skipRest}
              onAdd={addRest}
            />
            {sequence}
          </View>
        </View>
        {sheets}
      </DSScreen>
    );
  }

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.spacing.xl}
      bottomInset={40}
      header={
        <View style={{ gap: ds.spacing.md, paddingBottom: ds.spacing.sm }}>
          <SessionTopBar elapsed={elapsed} onMinimize={() => router.back()} onFinish={() => setFinishing(true)} />
          {rest ? <RestCapsule left={clock(restLeft)} onSkip={skipRest} onAdd={addRest} /> : null}
        </View>
      }>
      {progress}
      {plate}
      {sequence}
      {notesField}
      {sheets}
    </DSScreen>
  );
}

function Completed({ id }: { id: string }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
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
    const ok = await confirm('Excluir sessão?', 'Ela sai do histórico e dos gráficos de evolução. Não dá para desfazer.', 'Excluir', { danger: true });
    if (ok) remove.mutate(id, { onSuccess: () => router.back() });
  };
  const save = async () => {
    if (await persist(draft, notes)) {
      setCorrecting(false);
      toast('Correções salvas');
    }
  };

  const view = useMemo(() => draftFrom(data), [data]);
  const shown = correcting ? draft : view;
  const t = totals(shown);
  const minutes = Math.round((data.durationSeconds ?? 0) / 60);
  const [nameMain, nameLight] = splitWorkoutName(data.workoutName ?? 'Treino livre');
  const cells = summaryCells(data.durationSeconds, { sets: t.done, volumeKg: t.volume });

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={correcting ? ds.layout.groupGap : ds.layout.sectionGap}
      bottomInset={40}
      header={
        correcting ? (
          <DSStackHeader
            icon="close"
            backLabel="Cancelar correção"
            onBack={() => setCorrecting(false)}
            title="Corrigir sessão"
            subtitle={data.workoutName ?? 'Treino livre'}
            right={<PrimaryButton size="md" title="Salvar" loading={saving} onPress={save} style={{ paddingHorizontal: 18 }} />}
          />
        ) : (
          <DSStackHeader
            onBack={() => router.back()}
            right={
              <Press
                onPress={onDelete}
                accessibilityRole="button"
                accessibilityLabel="Excluir sessão"
                style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.feedback.errorSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="delete" size={22} color={c.feedback.error} />
              </Press>
            }
          />
        )
      }>
      {correcting ? (
        <StatsCard time={`${minutes} min`} sets={String(t.done)} volume={`${formatNumber(t.volume)} kg`} />
      ) : (
        <>
          <View>
            <DSText variant="overline">{formatLongDay(data.startedAt)}</DSText>
            <View accessibilityRole="header" accessible style={{ marginTop: ds.spacing.sm }}>
              <DSText variant="display">{nameMain}</DSText>
              {nameLight ? (
                <DSText variant="displayLight" tone="secondary">
                  {nameLight}
                </DSText>
              ) : null}
            </View>
            {data.planName || data.correctedAt ? (
              <DSText variant="meta" style={{ marginTop: ds.spacing.sm }}>
                {[data.planName, data.correctedAt ? `Corrigida em ${formatDateTime(data.correctedAt)}` : undefined].filter(Boolean).join(' · ')}
              </DSText>
            ) : null}
          </View>
          <SummaryRow cells={cells} />
        </>
      )}

      {shown.length === 0 ? (
        <EmptyState icon="fitness-center" iconColor={c.data.training} message="Nenhum exercício registrado nesta sessão." />
      ) : null}
      {correcting
        ? draft.map((exercise, i) => (
            <ExerciseCard
              key={exercise.key}
              exercise={exercise}
              onChange={(set) => update(exercise.key, (e) => ({ ...e, sets: e.sets.map((s) => (s.key === set.key ? set : s)) }))}
              onToggle={(set) => update(exercise.key, (e) => ({ ...e, sets: e.sets.map((s) => (s.key === set.key ? { ...s, done: !s.done } : s)) }))}
              onAddSet={() => update(exercise.key, (e) => ({ ...e, sets: [...e.sets, { ...nextSet(e), done: true }] }))}
              onRemove={() => setDraft(draft.filter((e) => e.key !== exercise.key))}
              errorOf={errorOf(i, exercise)}
            />
          ))
        : null}
      {!correcting && data.exercises?.length ? <ExerciseSets exercises={data.exercises} /> : null}
      {!correcting ? <DayNutrition startedAt={data.startedAt} /> : null}

      {correcting ? (
        <>
          <AddExerciseButton onPress={() => setPicking(true)} />
          <TextField label="Observações (opcional)" value={notes} onChangeText={setNotes} multiline />
          {banner ? (
            <DSText variant="meta" tone="error">
              {banner}
            </DSText>
          ) : null}
          <PrimaryButton title="Salvar correções" loading={saving} loadingTitle="Salvando…" onPress={save} />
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
          {data.notes ? (
            <View style={{ gap: ds.spacing.xs }}>
              <DSText variant="overline">Observações</DSText>
              <DSText variant="text">{data.notes}</DSText>
            </View>
          ) : null}
          {remove.error ? (
            <DSText variant="meta" tone="error">
              {remove.error.message}
            </DSText>
          ) : null}
          <SecondaryButton title="Corrigir registros" icon="edit" onPress={startCorrection} />
        </>
      )}
    </DSScreen>
  );
}
