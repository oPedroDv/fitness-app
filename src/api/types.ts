import type { components } from './schema';

/** Atalhos para os schemas do contrato OpenAPI do backend (`openapi/fitness-api.json`). */
type S = components['schemas'];

export type Account = S['AccountController.AccountResponse'];
export type Profile = S['ProfileController.ProfileResponse'];
export type ProfileInput = S['ProfileController.SaveProfileRequest'];
export type Goal = S['GoalView'];
export type GoalInput = S['GoalController.GoalRequest'];
export type GoalProgress = S['GoalProgressView'];
export type Metric = S['MetricDefinition'];
export type Measurement = S['MeasurementView'];
export type Evolution = S['EvolutionView'];
export type Exercise = S['ExerciseView'];
export type Plan = S['PlanView'];
export type PlanSummary = S['PlanView.Summary'];
export type PlanInput = S['PlanController.PlanRequest'];
export type PlanItemInput = S['PlanController.ItemRequest'];
export type PlannedParameters = S['PlannedParameters'];
export type Session = S['SessionView'];
export type SessionExercise = S['SessionView.ExerciseView'];
export type SessionSummary = S['SessionView.Summary'];
export type SetInput = S['SessionController.SetRequest'];
export type LastPerformance = S['ExerciseHistoryViews.LastPerformanceView'];
export type ExerciseEvolution = S['ExerciseHistoryViews.EvolutionView'];
export type EvolutionPoint = S['ExerciseHistoryViews.Point'];
export type Meal = S['MealView'];
export type MealInput = S['MealController.MealRequest'];
export type DailySummary = S['DailySummaryView'];
export type RecoveryRecord = S['RecoveryRecordView'];
export type RecoveryInput = S['RecoveryRecordController.RecoveryRequest'];
export type Onboarding = S['OnboardingController.OnboardingResponse'];
export type OnboardingInput = S['OnboardingController.SaveOnboardingRequest'];
export type WorkoutTemplate = S['WorkoutTemplateView'];

export type RecordingType = NonNullable<Exercise['recordingType']>;
export type Modality = NonNullable<Exercise['modality']>;
/** Modalidades do perfil: as do catálogo mais calistenia, natação e outras (ADR 0024, OB-07). */
export type ProfileModality = NonNullable<ProfileInput['modalities']>[number];
export type GoalType = NonNullable<Goal['type']>;
export type MealType = NonNullable<Meal['type']>;
