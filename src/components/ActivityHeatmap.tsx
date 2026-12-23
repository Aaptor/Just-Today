import { type TouchEvent, useMemo, useRef, useState } from 'react';
import { playBack, playEquipToggle, playStepSelect } from '../lib/sound';
import { formatDateKey } from '../lib/storage';

interface ActivityHeatmapProps {
  dailyPoints: Record<string, number>;
}

type CalendarViewMode = 'month' | 'year';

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

interface MiniMonthData {
  monthIndex: number;
  shortName: string;
  cells: CalendarCell[];
  activeDays: number;
  isCurrentMonth: boolean;
  isFutureMonth: boolean;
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

function buildMonthCells(
  year: number,
  month: number,
  dailyPoints: Record<string, number>,
  nowTime: number,
  todayKey: string
): { cells: CalendarCell[]; activeDays: number; monthPoints: number } {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (firstDay.getDay() + 6) % 7;

  const list: CalendarCell[] = [];
  for (let i = 0; i < leadingBlanks; i++) {
    list.push({
      key: `${year}-${month}-bs-${i}`,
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
    const cellDate = new Date(year, month, day);
    const dateKey = formatDateKey(cellDate);
    const isFuture = cellDate.getTime() > nowTime;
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
      label: `${MONTH_SHORT[month]} ${day}`,
      points,
      level: getHeatLevel(points),
      isToday,
      isFuture,
    });
  }

  const remainder = list.length % 7;
  if (remainder > 0) {
    const trailing = 7 - remainder;
    for (let i = 0; i < trailing; i++) {
      list.push({
        key: `${year}-${month}-be-${i}`,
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
}

export function ActivityHeatmap({ dailyPoints }: ActivityHeatmapProps) {
  const now = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const nowTime = now.getTime();
  const todayKey = formatDateKey(now);

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [monthOffset, setMonthOffset] = useState<number>(0);
  const [yearOffset, setYearOffset] = useState<number>(0);
  const [slideDir, setSlideDir] = useState<'left' | 'right' | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const viewDate = useMemo(
    () => new Date(currentYear, currentMonth + monthOffset, 1),
    [currentYear, currentMonth, monthOffset]
  );

  const viewYear =
    viewMode === 'year' ? currentYear + yearOffset : viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const canGoNext = viewMode === 'year' ? yearOffset < 0 : monthOffset < 0;

  const goPrev = () => {
    playBack();
    setSlideDir('right');
    setSelectedKey(null);
    if (viewMode === 'year') {
      setYearOffset((y) => y - 1);
    } else {
      setMonthOffset((m) => m - 1);
    }
  };

  const goNext = () => {
    if (!canGoNext) return;
    playStepSelect(0);
    setSlideDir('left');
    setSelectedKey(null);
    if (viewMode === 'year') {
      setYearOffset((y) => Math.min(0, y + 1));
    } else {
      setMonthOffset((m) => Math.min(0, m + 1));
    }
  };

  const goCurrent = () => {
    playStepSelect(1);
    setSlideDir('left');
    setSelectedKey(null);
    if (viewMode === 'year') {
      setYearOffset(0);
    } else {
      setMonthOffset(0);
    }
  };

  const handleToggleMode = (nextMode: CalendarViewMode) => {
    if (nextMode === viewMode) return;
    playEquipToggle(nextMode === 'year');
    setSlideDir(null);
    setSelectedKey(null);
    if (nextMode === 'year') {
      setYearOffset(viewDate.getFullYear() - currentYear);
    } else {
      const targetYear = currentYear + yearOffset;
      const targetMonth = targetYear === currentYear ? currentMonth : 11;
      setMonthOffset(
        (targetYear - currentYear) * 12 + (targetMonth - currentMonth)
      );
    }
    setViewMode(nextMode);
  };

  const handleZoomIntoMonth = (monthIndex: number) => {
    const targetOffset =
      (viewYear - currentYear) * 12 + (monthIndex - currentMonth);
    if (targetOffset > 0) return;
    playStepSelect(1);
    setSlideDir(null);
    setSelectedKey(null);
    setMonthOffset(targetOffset);
    setViewMode('month');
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

    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy) * 1.2) {
      return;
    }

    if (dx > 0) {
      goPrev();
    } else if (dx < 0 && canGoNext) {
      goNext();
    }
  };

  const monthData = useMemo(
    () =>
      buildMonthCells(
        viewDate.getFullYear(),
        viewMonth,
        dailyPoints,
        nowTime,
        todayKey
      ),
    [viewDate, viewMonth, dailyPoints, nowTime, todayKey]
  );

  const yearData = useMemo(() => {
    const months: MiniMonthData[] = [];
    let totalDays = 0;
    let totalPoints = 0;
    for (let m = 0; m < 12; m++) {
      const built = buildMonthCells(viewYear, m, dailyPoints, nowTime, todayKey);
      totalDays += built.activeDays;
      totalPoints += built.monthPoints;
      months.push({
        monthIndex: m,
        shortName: MONTH_SHORT[m],
        cells: built.cells,
        activeDays: built.activeDays,
        isCurrentMonth: viewYear === currentYear && m === currentMonth,
        isFutureMonth: viewYear === currentYear && m > currentMonth,
      });
    }
    return { months, totalDays, totalPoints };
  }, [viewYear, dailyPoints, nowTime, todayKey, currentYear, currentMonth]);

  const selectedCell = useMemo(() => {
    if (!selectedKey || viewMode !== 'month') return null;
    return monthData.cells.find((c) => c.dateKey === selectedKey) ?? null;
  }, [monthData.cells, selectedKey, viewMode]);

  const slideClass =
    slideDir === 'left'
      ? 'slide-from-right'
      : slideDir === 'right'
        ? 'slide-from-left'
        : '';

  const showJumpChip = viewMode === 'year' ? yearOffset !== 0 : monthOffset !== 0;

  return (
    <section
      className="heatmap-card"
      aria-label="Activity calendar heat map"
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

      {/* Top row: navigation + MONTH/YEAR zoom switch */}
      <div className="heatmap-header">
        <div className="heatmap-nav">
          <button
            type="button"
            className="heatmap-nav-btn"
            onClick={goPrev}
            aria-label={viewMode === 'year' ? 'Previous year' : 'Previous month'}
            title={viewMode === 'year' ? 'Previous year' : 'Previous month'}
          >
            ‹
          </button>
          <span className="heatmap-month-title">
            {viewMode === 'year'
              ? String(viewYear)
              : `${MONTH_NAMES[viewMonth]} ${viewDate.getFullYear()}`}
          </span>
          <button
            type="button"
            className="heatmap-nav-btn"
            disabled={!canGoNext}
            onClick={goNext}
            aria-label={viewMode === 'year' ? 'Next year' : 'Next month'}
            title={viewMode === 'year' ? 'Next year' : 'Next month'}
          >
            ›
          </button>
          {showJumpChip && (
            <button
              type="button"
              className="heatmap-today-jump"
              onClick={goCurrent}
            >
              {viewMode === 'year' ? String(currentYear) : 'TODAY'}
            </button>
          )}
        </div>

        <div className="heatmap-mode-toggle" role="group" aria-label="Calendar zoom">
          <button
            type="button"
            className={`heatmap-mode-btn ${viewMode === 'month' ? 'is-active' : ''}`}
            onClick={() => handleToggleMode('month')}
            aria-pressed={viewMode === 'month'}
          >
            MONTH
          </button>
          <button
            type="button"
            className={`heatmap-mode-btn ${viewMode === 'year' ? 'is-active' : ''}`}
            onClick={() => handleToggleMode('year')}
            aria-pressed={viewMode === 'year'}
          >
            YEAR
          </button>
        </div>
      </div>

      {/* Sub-stat row */}
      <div className="heatmap-subbar" aria-live="polite">
        <span className="heatmap-swipe-hint">
          {viewMode === 'year' ? 'TAP ANY MONTH TO ZOOM IN' : '‹ SWIPE MONTHS ›'}
        </span>
        <span className="heatmap-stat">
          {viewMode === 'year' ? (
            <>
              <strong className="heatmap-stat-hi">{yearData.totalDays}</strong>{' '}
              {yearData.totalDays === 1 ? 'DAY' : 'DAYS'}
              {yearData.totalPoints > 0
                ? ` · ${yearData.totalPoints.toLocaleString()} PTS`
                : ''}
            </>
          ) : selectedCell ? (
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
              <strong className="heatmap-stat-hi">{monthData.activeDays}</strong>{' '}
              {monthData.activeDays === 1 ? 'DAY' : 'DAYS'}
              {monthData.monthPoints > 0 ? ` · ${monthData.monthPoints} PTS` : ''}
            </>
          )}
        </span>
      </div>

      {viewMode === 'month' ? (
        <>
          <div className="heatmap-weekday-row" aria-hidden="true">
            {WEEKDAY_HEADERS.map((label, idx) => (
              <span key={idx} className="heatmap-weekday-label">
                {label}
              </span>
            ))}
          </div>

          <div
            key={`${viewDate.getFullYear()}-${viewMonth}`}
            className={`heatmap-month-grid ${slideClass}`}
            onMouseLeave={() => setSelectedKey(null)}
          >
            {monthData.cells.map((cell) => {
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
                />
              );
            })}
          </div>
        </>
      ) : (
        <div
          key={`year-${viewYear}`}
          className={`heatmap-year-grid ${slideClass}`}
        >
          {yearData.months.map((m) => (
            <button
              key={m.monthIndex}
              type="button"
              disabled={m.isFutureMonth}
              className={`heatmap-mini-month ${
                m.isCurrentMonth ? 'is-current-month' : ''
              } ${m.isFutureMonth ? 'is-future-month' : ''}`}
              onClick={() => handleZoomIntoMonth(m.monthIndex)}
              aria-label={`View ${MONTH_NAMES[m.monthIndex]} ${viewYear}, ${m.activeDays} active days`}
            >
              <span className="heatmap-mini-head">
                <span className="heatmap-mini-name">{m.shortName}</span>
                {m.activeDays > 0 && (
                  <span className="heatmap-mini-count">{m.activeDays}</span>
                )}
              </span>
              <span className="heatmap-mini-grid" aria-hidden="true">
                {m.cells.map((cell) =>
                  cell.dateKey === null ? (
                    <span key={cell.key} className="heatmap-mini-cell is-blank" />
                  ) : (
                    <span
                      key={cell.key}
                      className={`heatmap-mini-cell lvl-${cell.level} ${
                        cell.isToday ? 'is-today' : ''
                      } ${cell.isFuture ? 'is-future' : ''}`}
                    />
                  )
                )}
              </span>
            </button>
          ))}
        </div>
      )}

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
