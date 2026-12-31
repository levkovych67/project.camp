// src/widgets/BookingWizard/Calendar.tsx
// Календар заїздів однієї локації: натиснути можна лише день, що належить заїзду з вільними місцями.
// Гортається тільки між місяцями, де в цієї локації є заїзди.
'use client';

import { useMemo, useState } from 'react';
import { MONTHS_NOM, monthGrid, monthsWithShifts, shiftOnDay } from '@/entities/camp/logic';
import type { ShiftView } from '@/entities/camp/types';
import { Chevron } from './Chevron';
import styles from './BookingWizard.module.scss';

type Props = { shifts: ShiftView[]; selected?: string; onSelect: (id: string) => void };

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

export const Calendar = ({ shifts, selected, onSelect }: Props) => {
  const months = useMemo(() => monthsWithShifts(shifts), [shifts]);
  const chosen = shifts.find((s) => s.id === selected);
  const [index, setIndex] = useState(() => Math.max(0, months.indexOf((chosen ?? shifts[0])?.start.slice(0, 7) ?? '')));
  const month = months[Math.min(index, months.length - 1)];
  // Заїзд, обраний у списку поруч, календар показує сам: гортати до його місяця не треба
  const [shown, setShown] = useState(selected);
  if (selected !== shown) {
    setShown(selected);
    if (chosen && month !== chosen.start.slice(0, 7) && month !== chosen.end.slice(0, 7)) {
      setIndex(months.indexOf(chosen.start.slice(0, 7)));
    }
  }
  if (!month) return null;
  const [year, monthNumber] = month.split('-').map(Number);

  return (
    <div className={styles.calendar}>
      <div className={styles.calendarHead}>
        <button type="button" onClick={() => setIndex((i) => i - 1)} disabled={index === 0} aria-label="Попередній місяць із заїздами">
          <Chevron to="back" />
        </button>
        <strong aria-live="polite">
          {MONTHS_NOM[monthNumber - 1]} {year}
        </strong>
        <button type="button" onClick={() => setIndex((i) => i + 1)} disabled={index >= months.length - 1} aria-label="Наступний місяць із заїздами">
          <Chevron to="forward" />
        </button>
      </div>
      <div className={styles.calendarGrid} role="group" aria-label={`Заїзди, ${MONTHS_NOM[monthNumber - 1]} ${year}`}>
        {WEEKDAYS.map((day) => (
          <span key={day} className={styles.weekday} aria-hidden="true">
            {day}
          </span>
        ))}
        {monthGrid(year, monthNumber)
          .flat()
          .map((iso, i) => {
            if (!iso) return <span key={`pad-${i}`} />;
            const shift = shiftOnDay(shifts, iso);
            const day = Number(iso.slice(8));
            if (!shift) {
              return (
                <span key={iso} className={styles.day} aria-disabled="true">
                  {day}
                </span>
              );
            }
            const full = shift.seatsLeft === 0;
            return (
              <button
                key={iso}
                type="button"
                className={styles.day}
                data-shift="true"
                data-full={full}
                data-selected={shift.id === selected}
                data-edge={iso === shift.start ? 'start' : iso === shift.end ? 'end' : undefined}
                aria-pressed={shift.id === selected}
                disabled={full}
                onClick={() => onSelect(shift.id)}
                aria-label={`${day}, заїзд «${shift.name}»${full ? ', місць немає' : ''}`}>
                {day}
              </button>
            );
          })}
      </div>
      <p className={styles.calendarHint}>
        Зафарбовані дні — заїзди цієї локації. Натисніть будь-який день заїзду.
        {shifts.some((s) => s.seatsLeft === 0) && ' У заштрихованих місць уже немає.'}
      </p>
    </div>
  );
};
