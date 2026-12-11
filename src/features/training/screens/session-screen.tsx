import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { SetInput } from '@/api/types';
import { formatDateTime, formatNumber } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { useNow } from '@/lib/use-now';
import { useToast } from '@/ui';
import {
  BottomSheet,
  DSScreen,
  DSStackHeader,
  DSText,
  Icon,
  Press,
  PrimaryButton,
  RadialTint,
  SecondaryButton,
  TextField,
  useConfirm,
  useDS,
} from '@/ui/inoveo';
import { fixed, fontFamily, radius } from '@/ui/inoveo/tokens';

import { useDeleteSession, useFinishSession, useLastPerformances, useSaveSessionExercises, useSession } from '../api';
import { CatalogSheet } from '../components/catalog-sheet';
import { ExerciseCard } from '../components/exercise-card';
import { performedFields, volumeOf } from '../model/recording';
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

/** UC-TR-09/10/14: registrar, finalizar e descartar a sessão; consultar, corrigir e excluir a concluída. */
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
      <DSScreen padding={16} header={<DSStackHeader onBack={() => router.back()} title="Sessão" />}>
        <DSText tone="error">{session.error?.message ?? 'Sessão não encontrada.'}</DSText>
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

/** Resumo do topo da sessão (protótipo): Tempo · Séries · Volume, com brilho no canto. */
function StatsCard({ time, sets, volume }: { time: string; sets: string; volume: string }) {
  const { c } = useDS();
  const cell = (value: string, label: string, middle?: boolean) => (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        { flex: 1, alignItems: 'center' },
        middle ? { borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.border.subtle } : null,
      ]}>
      <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 22, letterSpacing: -0.44 }}>
        {value}
      </DSText>
      <DSText style={{ fontFamily: fontFamily[600], fontSize: 11, color: c.text.secondary, marginTop: 2 }}>{label}</DSText>
    </View>
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        overflow: 'hidden',
        paddingVertical: 14,
        paddingHorizontal: 4,
      }}>
      <RadialTint id="sessionTint" />
      {cell(time, 'Tempo')}
      {cell(sets, 'Séries', true)}
      {cell(volume, 'Volume')}
    </View>
  );
}

/** Botão tracejado "Adicionar exercício" (protótipo). */
function AddExerciseButton({ onPress }: { onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Adicionar exercício"
      style={{
        height: 54,
        borderRadius: 18,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: c.border.subtle,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}>
      <Icon name="add" size={22} color={c.brand.primary} />
      <DSText style={{ fontFamily: fontFamily[800], fontSize: 15, color: c.brand.primary }}>Adicionar exercício</DSText>
    </Press>
  );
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

  const restBar = rest ? (
    <View
      accessibilityRole="timer"
      accessibilityLabel={`Descanso: ${clock(restLeft)}`}
      style={{
        position: 'absolute',
        left: 12,
        right: 12,
        bottom: 30,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.sheet,
        overflow: 'hidden',
        shadowColor: fixed.shadow,
        shadowOpacity: 0.35,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 12 },
        elevation: 12,
      }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${Math.min(100, ((restLeft * 1000) / rest.total) * 100)}%`,
          backgroundColor: c.brand.soft,
        }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingRight: 10, paddingLeft: 18 }}>
        <Icon name="timer" size={24} color={c.brand.primary} />
        <View style={{ flex: 1 }}>
          <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.text.secondary }}>Descanso</DSText>
          <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 24, letterSpacing: -0.48 }}>
            {clock(restLeft)}
          </DSText>
        </View>
        <Press
          onPress={() => setRest((r) => (r ? { until: r.until + 15_000, total: r.total + 15_000 } : r))}
          accessibilityRole="button"
          accessibilityLabel="Mais 15 segundos de descanso"
          style={{ height: 44, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.surface.elevated, justifyContent: 'center' }}>
          <DSText style={{ fontFamily: fontFamily[800], fontSize: 14 }}>+15s</DSText>
        </Press>
        <Press
          onPress={() => setRest(null)}
          accessibilityRole="button"
          accessibilityLabel="Pular descanso"
          style={{ height: 44, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: c.brand.primary, justifyContent: 'center' }}>
          <DSText style={{ fontFamily: fontFamily[800], fontSize: 14, color: c.background.primary }}>Pular</DSText>
        </Press>
      </View>
    </View>
  ) : null;

  return (
    <DSScreen
      padding={16}
      bottomInset={rest ? 140 : 40}
      overlay={restBar}
      header={
        <DSStackHeader
          icon="keyboard-arrow-down"
          backLabel="Minimizar sessão"
          onBack={() => router.back()}
          title={data.workoutName ?? 'Treino livre'}
          subtitle="Em andamento"
          right={<PrimaryButton size="md" title="Finalizar" onPress={() => setFinishing(true)} style={{ paddingHorizontal: 18 }} />}
        />
      }>
      <StatsCard time={elapsed} sets={`${t.done}/${t.total}`} volume={`${formatNumber(t.volume)} kg`} />

      {draft.length === 0 ? (
        <DSText tone="secondary" style={{ textAlign: 'center', paddingVertical: 28, paddingHorizontal: 20, fontSize: 14, lineHeight: 21 }}>
          Sessão sem exercícios. Adicione o primeiro para começar a registrar séries.
        </DSText>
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
            const ok = await confirm(
              'Remover exercício?',
              done ? `${exercise.exerciseName} e suas ${done} séries registradas saem desta sessão.` : `${exercise.exerciseName} sai desta sessão.`,
              'Remover',
              { danger: true },
            );
            if (ok) commit(draft.filter((e) => e.key !== exercise.key));
          }}
          errorOf={errorOf(i, exercise)}
        />
      ))}
      {error ? <DSText variant="caption" tone="error">{error}</DSText> : null}

      <AddExerciseButton onPress={() => setPicking(true)} />
      <TextField
        label="Observações (opcional)"
        value={notes}
        onChangeText={(text) => {
          setNotes(text);
          commit(draft, text);
        }}
        multiline
      />

      <CatalogSheet
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setPicking(false);
          const exercise: DraftExercise = { key: draftKey(), exerciseId: picked.id, exerciseName: picked.name, recordingType: picked.recordingType, sets: [] };
          commit([...draft, { ...exercise, sets: plannedSets(exercise) }]);
        }}
      />

      <BottomSheet visible={finishing} onClose={() => setFinishing(false)} title="Finalizar sessão?">
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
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
                style={{ flexBasis: '47%', flexGrow: 1, backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 16, padding: 14 }}>
                <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.text.secondary }}>{label}</DSText>
                <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 20, marginTop: 4 }}>
                  {value}
                </DSText>
              </View>
            ))}
          </View>
          <DSText tone="secondary" style={{ fontSize: 13, lineHeight: 19 }}>
            Séries não marcadas não são salvas.
          </DSText>
          <PrimaryButton title="Finalizar e salvar" loading={finish.isPending} loadingTitle="Salvando…" onPress={onFinish} />
          <Press onPress={onDiscard} accessibilityRole="button" accessibilityLabel="Descartar sessão" pressedScale={1} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color: c.feedback.error }}>Descartar sessão</DSText>
          </Press>
        </View>
      </BottomSheet>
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
  const subtitle = [formatDateTime(data.startedAt), data.planName, data.correctedAt ? `corrigida em ${formatDateTime(data.correctedAt)}` : undefined]
    .filter(Boolean)
    .join(' · ');

  return (
    <DSScreen
      padding={16}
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
            title={data.workoutName ?? 'Treino livre'}
            subtitle={subtitle}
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
      <StatsCard time={`${minutes} min`} sets={String(t.done)} volume={`${formatNumber(t.volume)} kg`} />

      {shown.length === 0 ? (
        <DSText tone="secondary" style={{ textAlign: 'center', paddingVertical: 28, fontSize: 14 }}>
          Nenhum exercício registrado.
        </DSText>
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
        : view.map((exercise, i) => (
            <ExerciseCard key={exercise.key} exercise={exercise} readOnly personalRecord={data.exercises?.[i]?.personalRecord} />
          ))}

      {correcting ? (
        <>
          <AddExerciseButton onPress={() => setPicking(true)} />
          <TextField label="Observações (opcional)" value={notes} onChangeText={setNotes} multiline />
          {banner ? <DSText variant="caption" tone="error">{banner}</DSText> : null}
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
            <View style={{ gap: 4 }}>
              <DSText variant="label" tone="secondary">Observações</DSText>
              <DSText>{data.notes}</DSText>
            </View>
          ) : null}
          {remove.error ? <DSText variant="caption" tone="error">{remove.error.message}</DSText> : null}
          <SecondaryButton title="Corrigir registros" icon="edit" onPress={startCorrection} />
        </>
      )}
    </DSScreen>
  );
}
