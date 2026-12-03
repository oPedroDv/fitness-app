import { useState } from 'react';
import { Modal, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { RecordingType } from '@/api/types';
import { label, MUSCLE_GROUP, MODALITY, options, RECORDING_TYPE } from '@/lib/labels';
import { Body, Button, Card, Choice, Empty, ErrorBanner, Loading, Muted, Screen, Section, TextField } from '@/ui/components';
import { space } from '@/ui/theme';

import { useCreateCustomExercise, useExerciseSearch } from './api';

export type PickedExercise = { id: string; name: string; recordingType: RecordingType };

/** Busca no catálogo e nos exercícios personalizados (UC-TR-01/02) e criação rápida de personalizado (UC-TR-12). */
export function ExercisePicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (exercise: PickedExercise) => void;
}) {
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const search = useExerciseSearch(q.trim());
  const pick = (exercise: PickedExercise) => {
    onPick(exercise);
    setQ('');
    setCreating(false);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <Screen>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Body style={{ fontWeight: '600', fontSize: 18 }}>Escolher exercício</Body>
          <Button title="Fechar" variant="link" onPress={onClose} />
        </View>
        {creating ? (
          <CreateCustom initialName={q} onCreated={pick} onCancel={() => setCreating(false)} />
        ) : (
          <>
            <TextField label="Buscar" value={q} onChangeText={setQ} placeholder="Ex.: supino, corrida, prancha" autoFocus />
            <Button title="Criar exercício personalizado" variant="secondary" onPress={() => setCreating(true)} />
            {search.isPending ? <Loading /> : null}
            <ErrorBanner message={search.error?.message} />
            {search.data?.items?.length === 0 ? <Empty>Nenhum exercício encontrado.</Empty> : null}
            <View style={{ gap: space.sm }}>
              {search.data?.items?.map((exercise) => (
                <Card
                  key={exercise.id}
                  label={exercise.name}
                  onPress={() => pick({ id: exercise.id!, name: exercise.name!, recordingType: exercise.recordingType! })}>
                  <Body>{exercise.name}</Body>
                  <Muted>
                    {[
                      exercise.custom ? 'Personalizado' : label(MODALITY, exercise.modality),
                      label(MUSCLE_GROUP, exercise.muscleGroup),
                      label(RECORDING_TYPE, exercise.recordingType),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Muted>
                </Card>
              ))}
            </View>
          </>
        )}
      </Screen>
    </Modal>
  );
}

function CreateCustom({
  initialName,
  onCreated,
  onCancel,
}: {
  initialName: string;
  onCreated: (exercise: PickedExercise) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [recordingType, setType] = useState<RecordingType | undefined>();
  const create = useCreateCustomExercise();
  return (
    <Section title="Novo exercício personalizado">
      <Muted>Visível só para você. O tipo de registro não pode ser alterado depois.</Muted>
      <TextField label="Nome" value={name} onChangeText={setName} error={fieldError(create.error, 'name')} />
      <Choice label="Como registrar" options={options(RECORDING_TYPE)} value={recordingType} onChange={setType} error={fieldError(create.error, 'recordingType')} />
      <ErrorBanner message={bannerMessage(create.error, ['name', 'recordingType'])} />
      <Button
        title="Criar e usar"
        loading={create.isPending}
        onPress={() =>
          create.mutate(
            { name: name.trim(), recordingType: recordingType! },
            { onSuccess: (e) => onCreated({ id: e.id!, name: e.name!, recordingType: e.recordingType! }) },
          )
        }
        disabled={!recordingType}
      />
      <Button title="Voltar à busca" variant="link" onPress={onCancel} />
    </Section>
  );
}
