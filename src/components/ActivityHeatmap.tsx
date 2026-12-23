import { useMemo, useState } from 'react';
import { formatDateKey } from '../lib/storage';

interface ActivityHeatmapProps {
  dailyPoints: Record<string, number>;
  weeks?: number;
}

interface DayCell {
  dateKey: string;
  label: string;
  points: number;
  level: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
}

const MONTH_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

function getHeatLevel(points: number): 0 | 1 | 2 | 3 | 4 {
  if (points <= 0) return 0;
  if (points <= 40) return 1;
  if (points <= 119) return 2;
  if (points <= 199) return 3;
  return 4;
}

export function ActivityHeatmap({
  dailyPoints,
  weeks = 10,
}: ActivityHeatmapProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const { columns, monthHeaders, activeDays } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = formatDateKey(today);

    // Monday-indexed weekday (0 = Mon ... 6 = Sun)
    const todayDow = (today.getDay() + 6) % 7;

    // End on Sunday of the current week so the rightmost column is "this week"
    const endSunday = new Date(today);
    endSunday.setDate(today.getDate() + (6 - todayDow));

    const startMonday = new Date(endSunday);
    startMonday.setDate(endSunday.getDate() - (weeks * 7 - 1));

    const cols: DayCell[][] = [];
    const headers: { col: number; label: string }[] = [];
    let lastMonth = -1;
    let active = 0;

    for (let w = 0; w < weeks; w++) {
      const col: DayCell[] = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(startMonday);
        cellDate.setDate(startMonday.getDate() + w * 7 + d);
        const dateKey = formatDateKey(cellDate);
        const isFuture = cellDate.getTime() > today.getTime();
        const isToday = dateKey === todayKey;
        const points = isFuture ? 0 : (dailyPoints[dateKey] ?? 0);
        if (points > 0) active++;

        if (d === 0 && cellDate.getMonth() !== lastMonth) {
          headers.push({ col: w, label: MONTH_SHORT[cellDate.getMonth()] });
          lastMonth = cellDate.getMonth();
        }

        col.push({
          dateKey,
          label: `${MONTH_SHORT[cellDate.getMonth()]} ${cellDate.getDate()}`,
          points,
          level: getHeatLevel(points),
          isToday,
          isFuture,
        });
      }
      cols.push(col);
    }

    return { columns: cols, monthHeaders: headers, activeDays: active };
  }, [dailyPoints, weeks]);

  const selectedCell = useMemo(() => {
    if (!selectedKey) return null;
    for (const col of columns) {
      const found = col.find((c) => c.dateKey === selectedKey);
      if (found) return found;
    }
    return null;
  }, [columns, selectedKey]);

  const monthByCol = useMemo(() => {
    const map = new Map<number, string>();
    for (const h of monthHeaders) {
      map.set(h.col, h.label);
    }
    return map;
  }, [monthHeaders]);

  return (
    <section className="heatmap-card" aria-label="Daily activity calendar heat map">
      {/* Calendar binder rings illustration */}
      <div className="heatmap-rings" aria-hidden="true">
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
      </div>

      <div className="heatmap-header">
        <span className="heatmap-title">
          <svg
            viewBox="0 0 18 18"
            fill="none"
            className="heatmap-cal-icon"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="3.5"
              width="14"
              height="12.5"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M2 7H16M5.5 1.5V4.5M12.5 1.5V4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="square"
            />
            <rect x="5" y="9.5" width="2.5" height="2.5" fill="currentColor" />
            <rect x="10.5" y="9.5" width="2.5" height="2.5" fill="currentColor" />
          </svg>
          ACTIVITY LOG
        </span>

        <span className="heatmap-stat" aria-live="polite">
          {selectedCell ? (
            selectedCell.points > 0 ? (
              <>
                {selectedCell.label} ·{' '}
                <strong className="heatmap-stat-hi">
                  +{selectedCell.points} PTS
                </strong>
              </>
            ) : (
              `${selectedCell.label} · REST`
            )
          ) : (
            <>
              <strong className="heatmap-stat-hi">{activeDays}</strong>{' '}
              {activeDays === 1 ? 'DAY' : 'DAYS'} / {weeks}W
            </>
          )}
        </span>
      </div>

      {/* Month strip */}
      <div
        className="heatmap-months"
        style={{ gridTemplateColumns: `20px repeat(${weeks}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        <span />
        {columns.map((_, colIdx) => (
          <span key={colIdx} className="heatmap-month-label">
            {monthByCol.get(colIdx) ?? ''}
          </span>
        ))}
      </div>

      {/* Calendar matrix: M–S rows x 10 weeks */}
      <div className="heatmap-body">
        <div className="heatmap-weekdays" aria-hidden="true">
          <span>M</span>
          <span />
          <span>W</span>
          <span />
          <span>F</span>
          <span />
          <span>S</span>
        </div>

        <div
          className="heatmap-grid"
          style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
          onMouseLeave={() => setSelectedKey(null)}
        >
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="heatmap-col">
              {col.map((cell) => {
                const isSelected = selectedKey === cell.dateKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    disabled={cell.isFuture}
                    className={`heatmap-cell lvl-${cell.level} ${
                      cell.isToday ? 'is-today' : ''
                    } ${cell.isFuture ? 'is-future' : ''} ${
                      isSelected ? 'is-selected' : ''
                    }`}
                    onMouseEnter={() => {
                      if (!cell.isFuture) setSelectedKey(cell.dateKey);
                    }}
                    onClick={() => {
                      if (!cell.isFuture) {
                        setSelectedKey((prev) =>
                          prev === cell.dateKey ? null : cell.dateKey
                        );
                      }
                    }}
                    title={
                      cell.isFuture
                        ? cell.label
                        : cell.points > 0
                          ? `${cell.label}: +${cell.points} pts`
                          : `${cell.label}: Rest day`
                    }
                    aria-label={
                      cell.points > 0
                        ? `${cell.label}, ${cell.points} points`
                        : `${cell.label}, rest day`
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="heatmap-footer" aria-hidden="true">
        <span className="heatmap-today-key">
          <span className="heatmap-today-swatch" />
          TODAY
        </span>
        <span className="heatmap-legend">
          <span>LESS</span>
          <span className="heatmap-legend-box lvl-0" />
          <span className="heatmap-legend-box lvl-1" />
          <span className="heatmap-legend-box lvl-2" />
          <span className="heatmap-legend-box lvl-3" />
          <span className="heatmap-legend-box lvl-4" />
          <span>MORE</span>
        </span>
      </div>
    </section>
  );
}
