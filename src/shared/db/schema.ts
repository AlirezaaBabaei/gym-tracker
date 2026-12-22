/**
 * The part of the database the app reads and writes, in the shape Supabase
 * expects. Keep it in step with supabase/migrations.
 */
type CustomExerciseRow = {
  id: string;
  user_id: string;
  name: string;
  muscle: string;
  equipment: string;
  created_at: string;
};

type WorkoutRow = {
  id: string;
  user_id: string;
  name: string;
  started_at: string;
  finished_at: string;
};

type WorkoutExerciseRow = {
  id: string;
  workout_id: string;
  position: number;
  exercise_id: string;
  exercise_name: string;
};

type SetRow = {
  id: string;
  workout_exercise_id: string;
  position: number;
  weight_kg: number;
  reps: number;
};

export type WorkoutPayload = {
  id: string;
  name: string;
  started_at: string;
  finished_at: string;
  exercises: {
    id: string;
    exercise_id: string;
    exercise_name: string;
    sets: { id: string; weight_kg: number; reps: number }[];
  }[];
};

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

type ChildTable<Row, Name extends string, Column extends string, Parent extends string> = {
  Row: Row;
  Insert: Row;
  Update: Partial<Row>;
  Relationships: [
    {
      foreignKeyName: Name;
      columns: [Column];
      isOneToOne: false;
      referencedRelation: Parent;
      referencedColumns: ['id'];
    },
  ];
};

export type Database = {
  public: {
    Tables: {
      custom_exercises: Table<CustomExerciseRow, 'id' | 'name' | 'muscle' | 'equipment'>;
      workouts: Table<WorkoutRow, 'id' | 'name' | 'started_at' | 'finished_at'>;
      workout_exercises: ChildTable<
        WorkoutExerciseRow,
        'workout_exercises_workout_id_fkey',
        'workout_id',
        'workouts'
      >;
      sets: ChildTable<
        SetRow,
        'sets_workout_exercise_id_fkey',
        'workout_exercise_id',
        'workout_exercises'
      >;
    };
    Views: Record<string, never>;
    Functions: {
      save_workout: { Args: { workout: WorkoutPayload }; Returns: undefined };
    };
  };
};
