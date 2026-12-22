import { formatDateKey, getTodayDateKey } from '../lib/storage';

interface ProgressStripProps {
  completedDates: string[];
  totalWorkouts: number;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getCurrentWeekDays(): { label: string; dateKey: string; isToday: boolean }[] {
  const now = new Date();
  const todayKey = getTodayDateKey();
  // Monday = 0, ..., Sunday = 6
  const dayOfWeek = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - dayOfWeek);

  return DAY_LABELS.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const dateKey = formatDateKey(d);
    return {
      label,
      dateKey,
      isToday: dateKey === todayKey,
    };
  });
}

export function ProgressStrip({
  completedDates,
  totalWorkouts,
}: ProgressStripProps) {
  const completedSet = new Set(completedDates);
  const weekDays = getCurrentWeekDays();
  const weekCount = weekDays.filter((d) => completedSet.has(d.dateKey)).length;

  return (
    <div className="progress-strip" aria-label="Weekly workout progress">
      <div className="progress-dots" role="list">
        {weekDays.map((day) => {
          const done = completedSet.has(day.dateKey);
          return (
            <div
              key={day.dateKey}
              role="listitem"
              className="progress-day"
              title={`${day.dateKey}${done ? ' — Completed' : ''}`}
            >
              <span
                className={`progress-dot ${done ? 'done' : ''} ${
                  day.isToday ? 'today' : ''
                }`}
                aria-label={`${day.dateKey}: ${done ? 'completed' : 'not completed'}`}
              />
              <span className={`progress-day-label ${day.isToday ? 'today' : ''}`}>
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="progress-counts">
        <span className="progress-week">{weekCount} this week</span>
        <span className="dot">·</span>
        <span className="progress-total">{totalWorkouts} total</span>
      </div>
    </div>
  );
}
