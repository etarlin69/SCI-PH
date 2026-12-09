import type { ReactNode } from 'react';
import { useAuth } from '../../../auth';
import { HOSPITAL_SCREEN_PERMISSIONS } from '../../../components/common/navigation';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AlertBanner, Card } from '../../../components/shared';
import { cn } from '../../../utils/cn';
import { clinicalApi } from '../api';
import { useClinicalQuery } from '../hooks/useClinicalQuery';
import type { ClinicalEncounterSummary, Guid } from '../types/clinical.types';
import { ENCOUNTER_TYPE_LABELS, formatDateTimeUtc } from '../utils/clinicalLabels';
import { EncounterStatusBadge, TriagePriorityBadge } from './ClinicalBadges';
import { EncounterProgress } from './EncounterProgress';
import { EncounterSubject } from './EncounterSubject';
import { QueryView } from './QueryView';

const TABS = [
    { to: '', label: 'Expediente', end: true, anyOf: HOSPITAL_SCREEN_PERMISSIONS.encounters },
    { to: 'triage', label: 'Triage', end: false, anyOf: HOSPITAL_SCREEN_PERMISSIONS.triage },
    { to: 'medicacion', label: 'Medicación y egreso', end: false, anyOf: HOSPITAL_SCREEN_PERMISSIONS.medication },
];

export interface EncounterShellProps {
    encounterId: Guid;
    children: (encounter: ClinicalEncounterSummary, reloadEncounter: () => void) => ReactNode;
}

/** Cabecera común de una atención (sujeto, estado, prioridad) y pestañas entre sus vistas. */
export function EncounterShell({ encounterId, children }: EncounterShellProps) {
    const { canAny } = useAuth();
    const { state, reload } = useClinicalQuery(encounterId, (signal) => clinicalApi.getEncounter(encounterId, signal));
    const base = `/hospital/atenciones/${encounterId}`;

    return (
        <div className="flex flex-col gap-4">
            <Link
                to="/hospital/atenciones"
                className="inline-flex w-fit items-center gap-1.5 text-sm text-primary-600 no-underline hover:underline"
            >
                <ArrowLeft size={16} aria-hidden="true" />
                Atenciones abiertas
            </Link>
            <QueryView state={state} onRetry={reload} errorTitle="No se pudo cargar la atención." loadingLabel="Cargando atención…">
                {(encounter) => (
                    <>
                        <Card as="div" className="border-t-4 border-t-primary-600">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex min-w-0 flex-col gap-1">
                                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Paciente</span>
                                    <span className="text-lg">
                                        <EncounterSubject patient={encounter.patient} temporaryPatientCode={encounter.temporaryPatientCode} variant="full" />
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <TriagePriorityBadge priority={encounter.latestTriagePriority} />
                                    <EncounterStatusBadge status={encounter.status} />
                                </div>
                            </div>

                            {!encounter.patient && (
                                <AlertBanner tone="warning" title="Paciente no identificado (NN)" className="mt-3">
                                    Los registros quedan en esta misma atención y se conservan cuando se identifique al paciente.
                                </AlertBanner>
                            )}
                            {encounter.patient && encounter.temporaryPatientCode && (
                                <p className="m-0 mt-2 text-xs text-ink-muted">
                                    Llegó como NN
                                    {encounter.identifiedAtUtc && <> · identificado el {formatDateTimeUtc(encounter.identifiedAtUtc)}</>} · código
                                    original <span className="break-all font-mono">{encounter.temporaryPatientCode}</span>
                                </p>
                            )}

                            <dl className="m-0 mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line-soft pt-3 text-sm sm:grid-cols-4">
                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-xs text-ink-muted">Tipo de atención</dt>
                                    <dd className="m-0 font-medium text-ink">{ENCOUNTER_TYPE_LABELS[encounter.type]}</dd>
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-xs text-ink-muted">Inicio</dt>
                                    <dd className="tabular m-0 font-medium text-ink">{formatDateTimeUtc(encounter.startedAtUtc)}</dd>
                                </div>
                                {encounter.endedAtUtc && (
                                    <div className="flex flex-col gap-0.5">
                                        <dt className="text-xs text-ink-muted">Cierre</dt>
                                        <dd className="tabular m-0 font-medium text-ink">{formatDateTimeUtc(encounter.endedAtUtc)}</dd>
                                    </div>
                                )}
                                {encounter.reason && (
                                    <div className="col-span-2 flex min-w-0 flex-col gap-0.5">
                                        <dt className="text-xs text-ink-muted">Motivo</dt>
                                        <dd className="m-0 break-words font-medium text-ink">{encounter.reason}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className="mt-4 flex flex-col gap-2 border-t border-line-soft pt-3">
                                <EncounterProgress type={encounter.type} status={encounter.status} />
                                {encounter.type === 'Prehospital' && (
                                    <p className="m-0 text-xs text-ink-muted">
                                        Misma atención desde la ambulancia: lo registrado en el prehospitalario sigue aquí.
                                    </p>
                                )}
                            </div>

                            <nav aria-label="Secciones de la atención" className="mt-4 flex flex-wrap gap-1 border-t border-line-soft pt-3">
                                {TABS.filter((tab) => canAny(tab.anyOf)).map((tab) => (
                                    <NavLink
                                        key={tab.label}
                                        to={tab.to ? `${base}/${tab.to}` : base}
                                        end={tab.end}
                                        className={({ isActive }) =>
                                            cn(
                                                'rounded-md px-3 py-1.5 text-sm no-underline',
                                                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600',
                                                isActive ? 'bg-primary-100 font-semibold text-primary-700' : 'text-ink-3 hover:bg-surface-hover',
                                            )
                                        }
                                    >
                                        {tab.label}
                                    </NavLink>
                                ))}
                            </nav>
                        </Card>
                        {children(encounter, reload)}
                    </>
                )}
            </QueryView>
        </div>
    );
}
