import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { ensureDay } from '@/lib/seed/ensure';
import { getLogicalDate, weekdayOf } from '@/lib/date/turno';
import type { Workout, WorkoutExercise, ExerciseCatalog } from '@/lib/supabase/database.types';
import { ExerciseLog } from '@/components/ejercicios/exercise-log';
import { WorkoutActions } from '@/components/ejercicios/workout-actions';
import { MachineCatalog } from '@/components/ejercicios/machine-catalog';
import { ROUTINE } from '@/lib/seed/plan';
import { cn } from '@/lib/utils';
import { Dumbbell, Moon, HeartPulse } from 'lucide-react';

export const dynamic = 'force-dynamic';

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default async function EjerciciosPage() {
  const session = await getSession();
  const profile = session!.profile!;
  const supabase = createClient();
  const fecha = getLogicalDate(new Date(), profile.hora_despertar ?? '17:30', profile.zona_horaria ?? undefined);
  await ensureDay(supabase, session!.userId, fecha, profile);

  const [workoutRes, catRes] = await Promise.all([
    supabase.from('workouts').select('*, workout_exercises(*)').eq('user_id', session!.userId).eq('fecha', fecha).maybeSingle(),
    supabase.from('exercise_catalog').select('*').eq('activo', true).order('categoria').order('nombre'),
  ]);

  const workout = workoutRes.data as (Workout & { workout_exercises: WorkoutExercise[] }) | null;
  const exercises = (workout?.workout_exercises ?? []).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
  const catalog = (catRes.data ?? []) as ExerciseCatalog[];
  const wd = weekdayOf(fecha);

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ejercicios</h1>
        <p className="mt-0.5 text-sm text-muted">Cardio para perder grasa · máquinas para conservar músculo</p>
      </div>

      <div className="rounded-xl border border-brand/20 bg-brand/[0.07] px-3 py-2 text-xs text-brand-400">
        Objetivo: <span className="font-semibold">conservar masa muscular durante la pérdida de peso.</span> La caminata inclinada es un ejercicio principal válido; no es necesario correr.
      </div>

      {/* Entrenamiento de hoy */}
      {workout ? (
        <div className="card">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold">{workout.tipo}</h2>
              <p className="text-xs text-muted">
                {workout.estado === 'cancelado'
                  ? `Cancelado · ${workout.motivo_cancelacion}`
                  : workout.estado === 'completado' ? 'Completado' : '19:30 – 21:00'}
              </p>
            </div>
            <span className={cn('chip', workout.estado === 'completado' ? 'bg-brand/15 text-brand-400' : workout.estado === 'cancelado' ? 'bg-danger/15 text-red-300' : 'bg-white/[0.06] text-muted')}>
              {workout.estado}
            </span>
          </div>

          {workout.estado !== 'cancelado' && (
            <div className="mb-3 space-y-2">
              {exercises.map((ex) => <ExerciseLog key={ex.id} ex={ex} />)}
            </div>
          )}

          <WorkoutActions workoutId={workout.id} estado={workout.estado} />
        </div>
      ) : (
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-muted">
            <Moon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">Día de descanso</p>
            <p className="text-xs text-muted">
              {wd === 0 ? 'Descanso obligatorio. Sin entrenamiento programado.' : 'Descanso. Caminata opcional y registro de pasos.'}
            </p>
          </div>
        </div>
      )}

      {/* Rutina semanal */}
      <div>
        <h2 className="section-title mb-3 flex items-center gap-2"><HeartPulse className="h-4.5 w-4.5 text-aqua" /> Rutina semanal</h2>
        <div className="space-y-2">
          {ROUTINE.slice().sort((a, b) => (a.weekday === 0 ? 7 : a.weekday) - (b.weekday === 0 ? 7 : b.weekday)).map((day) => (
            <div key={day.weekday} className={cn('card-flat p-3', day.weekday === wd && 'border-brand/40')}>
              <div className="flex items-center gap-2">
                <span className={cn('flex h-7 w-9 items-center justify-center rounded-lg text-xs font-bold', day.descanso ? 'bg-white/[0.05] text-muted' : 'bg-brand/15 text-brand')}>
                  {DIAS[day.weekday]}
                </span>
                <span className="text-sm font-semibold">{day.tipo}</span>
              </div>
              {!day.descanso && (
                <p className="mt-1.5 text-xs text-muted">
                  {day.ejercicios.map((e) => e.nombre + (e.duracionMin ? ` ${e.duracionMin}′` : e.series ? ` ${e.series}×${e.reps}` : '')).join(' · ')}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Catálogo de máquinas */}
      <div>
        <h2 className="section-title mb-3">Catálogo de máquinas</h2>
        <MachineCatalog items={catalog} />
      </div>
    </div>
  );
}
