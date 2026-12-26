import { CheckCircle2, Circle, MapPin } from 'lucide-react';
import { SHIPMENT_FLOW } from '../lib/constants.js';
import { formatDateTime } from '../lib/utils.js';
import { classNames } from '../lib/utils.js';

// Vertical progress timeline: completed steps (from events) + upcoming steps.
export default function Timeline({ events = [], currentStatus }) {
  const doneStatuses = new Set(events.map((e) => e.status));
  const currentIndex = SHIPMENT_FLOW.indexOf(currentStatus);
  // Events arrive oldest-first: keep the most recent event for each status so
  // repeated updates (e.g. two "In Transit" scans) never show stale details.
  const latestByStatus = new Map();
  for (const e of events) latestByStatus.set(e.status, e);

  return (
    <ol className="relative space-y-0">
      {SHIPMENT_FLOW.map((status, i) => {
        const isDone = doneStatuses.has(status) || i < currentIndex;
        const isCurrent = status === currentStatus;
        const event = latestByStatus.get(status);
        const isLast = i === SHIPMENT_FLOW.length - 1;
        return (
          <li key={status} className="relative flex gap-4 pb-7 last:pb-0">
            {!isLast && (
              <span
                className={classNames(
                  'absolute left-[13px] top-7 h-[calc(100%-20px)] w-0.5',
                  isDone ? 'bg-emerald-400' : 'bg-slate-200'
                )}
              />
            )}
            <span
              className={classNames(
                'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 bg-white',
                isDone
                  ? 'border-emerald-500 text-emerald-500'
                  : isCurrent
                    ? 'border-brand-orange text-brand-orange'
                    : 'border-slate-300 text-slate-300'
              )}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Circle className="h-3 w-3 fill-current" />
              )}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p
                  className={classNames(
                    'text-sm font-bold',
                    isDone || isCurrent ? 'text-navy-deep' : 'text-slate-400'
                  )}
                >
                  {status}
                </p>
                {isCurrent && (
                  <span className="rounded-full bg-brand-orange-light px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-orange-dark">
                    Current
                  </span>
                )}
              </div>
              {event ? (
                <div className="mt-1 space-y-0.5 text-sm text-slate-600">
                  {event.location && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                      {event.location}
                    </p>
                  )}
                  {event.description && <p>{event.description}</p>}
                  <p className="text-xs text-slate-400">{formatDateTime(event.timestamp)}</p>
                </div>
              ) : (
                <p className="mt-0.5 text-xs text-slate-400">
                  {isDone ? 'Completed' : 'Pending'}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
