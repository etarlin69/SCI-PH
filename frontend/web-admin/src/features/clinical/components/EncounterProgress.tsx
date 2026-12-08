import { Check } from 'lucide-react';
import { cn } from '../../../utils/cn';
import type { ClinicalEncounterStatus, ClinicalEncounterType } from '../types/clinical.types';

type StepState = 'done' | 'current' | 'upcoming';

interface Step {
    key: string;
    label: string;
    state: StepState;
}

/**
 * Pasos visuales de la continuidad de UNA atención, derivados solo del estado y del tipo reales (sin estados nuevos).
 * Es una guía de lectura: el backend sigue decidiendo qué transiciones son válidas.
 */
export function encounterSteps(type: ClinicalEncounterType, status: ClinicalEncounterStatus): Step[] {
    const prehospital = type === 'Prehospital';
    const intake: StepState = status === 'Created' || status === 'Received' ? 'current' : 'done';
    const care: StepState =
        status === 'InProgress' || status === 'InEvolution' ? 'current' : status === 'Transferred' || status === 'Closed' ? 'done' : 'upcoming';
    const steps: Step[] = [];
    if (prehospital) steps.push({ key: 'prehospital', label: 'Prehospitalaria', state: 'done' });
    steps.push({ key: 'intake', label: prehospital || status === 'Received' ? 'Recibida en hospital' : 'Abierta en recepción', state: intake });
    steps.push({ key: 'care', label: 'Atención hospitalaria', state: status === 'Cancelled' ? 'upcoming' : care });
    if (status === 'Transferred') steps.push({ key: 'transfer', label: 'En traslado', state: 'current' });
    if (status === 'Cancelled') steps.push({ key: 'end', label: 'Cancelada', state: 'current' });
    else steps.push({ key: 'end', label: 'Cerrada', state: status === 'Closed' ? 'done' : 'upcoming' });
    return steps;
}

const STATE_TEXT: Record<StepState, string> = { done: 'completado', current: 'etapa actual', upcoming: 'pendiente' };

/** Progresión de la atención: deja claro que es la MISMA atención desde el prehospitalario hasta el cierre. */
export function EncounterProgress({ type, status }: { type: ClinicalEncounterType; status: ClinicalEncounterStatus }) {
    const steps = encounterSteps(type, status);
    return (
        <ol aria-label="Progreso de la atención" className="m-0 flex list-none flex-wrap items-center gap-x-1 gap-y-2 p-0">
            {steps.map((step, index) => (
                <li key={step.key} className="flex items-center gap-1" aria-current={step.state === 'current' ? 'step' : undefined}>
                    <span
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                            step.state === 'done' && 'bg-success-50 text-success-700',
                            step.state === 'current' && 'bg-info-600 text-white',
                            step.state === 'upcoming' && 'border border-dashed border-line-strong text-ink-muted',
                        )}
                    >
                        {step.state === 'done' ? (
                            <Check size={12} aria-hidden="true" />
                        ) : (
                            <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', step.state === 'current' ? 'bg-white' : 'bg-line-strong')} />
                        )}
                        {step.label}
                        <span className="sr-only"> ({STATE_TEXT[step.state]})</span>
                    </span>
                    {index < steps.length - 1 && (
                        <span aria-hidden="true" className="h-px w-4 bg-line-strong" />
                    )}
                </li>
            ))}
        </ol>
    );
}
