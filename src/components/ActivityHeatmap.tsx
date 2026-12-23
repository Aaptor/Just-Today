import { type TouchEvent, useMemo, useRef, useState } from 'react';
import { playBack, playStepSelect } from '../lib/sound';
import { formatDateKey } from '../lib/storage';

interface ActivityHeatmapProps {
  dailyPoints: Record<string, number>;
}

interface CalendarCell {
  key: string;
  dateKey: string | null;
  dayNum: number | null;
  label: string;
  points: number;
  level: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
}

const MONTH_NAMES = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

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

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const SWIPE_THRESHOLD_PX = 40;

function getHeatLevel(points: number): 0 | 1 | 2 | 3 | 4 {
  if (points <= 0) return 0;
  if (points <= 40) return 1;
  if (points <= 119) return 2;
  if (points <= 199) return 3;
  return 4;
}

export function ActivityHeatmap({ dailyPoints }: ActivityHeatmapProps) {
  const now = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayKey = formatDateKey(now);

  // Offset in months from the current month (0 = this month, -1 = last month, etc.)
  const [monthOffset, setMonthOffset] = useState<number>(0);
  const [slideDir, setSlideDir] = useState<'left' | 'right' | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const viewDate = useMemo(
    () => new Date(currentYear, currentMonth + monthOffset, 1),
    [currentYear, currentMonth, monthOffset]
  );

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const canGoNext = monthOffset < 0;

  const goPrevMonth = () => {
    playBack();
    setSlideDir('right');
    setSelectedKey(null);
    setMonthOffset((m) => m - 1);
  };

  const goNextMonth = () => {
    if (!canGoNext) return;
    playStepSelect(0);
    setSlideDir('left');
    setSelectedKey(null);
    setMonthOffset((m) => Math.min(0, m + 1));
  };

  const goTodayMonth = () => {
    if (monthOffset === 0) return;
    playStepSelect(1);
    setSlideDir('left');
    setSelectedKey(null);
    setMonthOffset(0);
  };

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    // Ignore predominantly vertical scroll swipes
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy) * 1.2) {
      return;
    }

    if (dx > 0) {
      // Swipe right -> previous month
      goPrevMonth();
    } else if (dx < 0 && canGoNext) {
      // Swipe left -> next month
      goNextMonth();
    }
  };

  const { cells, activeDays, monthPoints } = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Monday-indexed offset (0 = Mon ... 6 = Sun)
    const leadingBlanks = (firstDay.getDay() + 6) % 7;

    const list: CalendarCell[] = [];
    for (let i = 0; i < leadingBlanks; i++) {
      list.push({
        key: `blank-start-${i}`,
        dateKey: null,
        dayNum: null,
        label: '',
        points: 0,
        level: 0,
        isToday: false,
        isFuture: false,
      });
    }

    let active = 0;
    let totalPts = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(viewYear, viewMonth, day);
      const dateKey = formatDateKey(cellDate);
      const isFuture = cellDate.getTime() > now.getTime();
      const isToday = dateKey === todayKey;
      const points = isFuture ? 0 : (dailyPoints[dateKey] ?? 0);

      if (points > 0) {
        active++;
        totalPts += points;
      }

      list.push({
        key: dateKey,
        dateKey,
        dayNum: day,
        label: `${MONTH_SHORT[viewMonth]} ${day}`,
        points,
        level: getHeatLevel(points),
        isToday,
        isFuture,
      });
    }

    // Pad trailing blanks to complete the final week row cleanly
    const remainder = list.length % 7;
    if (remainder > 0) {
      const trailing = 7 - remainder;
      for (let i = 0; i < trailing; i++) {
        list.push({
          key: `blank-end-${i}`,
          dateKey: null,
          dayNum: null,
          label: '',
          points: 0,
          level: 0,
          isToday: false,
          isFuture: false,
        });
      }
    }

    return { cells: list, activeDays: active, monthPoints: totalPts };
  }, [viewYear, viewMonth, dailyPoints, now, todayKey]);

  const selectedCell = useMemo(() => {
    if (!selectedKey) return null;
    return cells.find((c) => c.dateKey === selectedKey) ?? null;
  }, [cells, selectedKey]);

  const monthKey = `${viewYear}-${viewMonth}`;

  return (
    <section
      className="heatmap-card"
      aria-label="Monthly activity calendar heat map"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Desk-calendar binder rings illustration */}
      <div className="heatmap-rings" aria-hidden="true">
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
        <span className="heatmap-ring" />
      </div>

      {/* Top row: month switcher + live stat */}
      <div className="heatmap-header">
        <div className="heatmap-nav">
          <button
            type="button"
            className="heatmap-nav-btn"
            onClick={goPrevMonth}
            aria-label="Previous month"
            title="Previous month"
          >
            ‹
          </button>
          <span className="heatmap-month-title">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            className="heatmap-nav-btn"
            disabled={!canGoNext}
            onClick={goNextMonth}
            aria-label="Next month"
            title="Next month"
          >
            ›
          </button>
          {monthOffset !== 0 && (
            <button
              type="button"
              className="heatmap-today-jump"
              onClick={goTodayMonth}
            >
              TODAY
            </button>
          )}
        </div>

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
              {activeDays === 1 ? 'DAY' : 'DAYS'}
              {monthPoints > 0 ? ` · ${monthPoints} PTS` : ''}
            </>
          )}
        </span>
      </div>

      {/* Weekday headers */}
      <div className="heatmap-weekday-row" aria-hidden="true">
        {WEEKDAY_HEADERS.map((label, idx) => (
          <span key={idx} className="heatmap-weekday-label">
            {label}
          </span>
        ))}
      </div>

      {/* Single-month 7-column calendar heat map */}
      <div
        key={monthKey}
        className={`heatmap-month-grid ${
          slideDir === 'left'
            ? 'slide-from-right'
            : slideDir === 'right'
              ? 'slide-from-left'
              : ''
        }`}
        onMouseLeave={() => setSelectedKey(null)}
      >
        {cells.map((cell) => {
          if (cell.dateKey === null || cell.dayNum === null) {
            return (
              <span
                key={cell.key}
                className="heatmap-cell is-blank"
                aria-hidden="true"
              />
            );
          }

          const isSelected = selectedKey === cell.dateKey;
          return (
            <button
              key={cell.key}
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
            >
              <span className="heatmap-day-num">{cell.dayNum}</span>
            </button>
          );
        })}
      </div>

      <div className="heatmap-footer" aria-hidden="true">
        <span className="heatmap-swipe-hint">‹ SWIPE MONTHS ›</span>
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
