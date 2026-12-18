import React, { useMemo } from 'react';
import { useCalendar } from '../contexts/CalendarContext';

interface CalendarViewProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

const YEAR = 2027;
const monthNames = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const createMonthDays = (month: number): CalendarDay[] => {
  const firstDay = new Date(YEAR, month, 1);
  const daysInMonth = new Date(YEAR, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(YEAR, month, 0).getDate();
  const leadingDays = firstDay.getDay();
  const days = Array.from({ length: 42 }, (_, index) => {
    const dayIndex = index - leadingDays + 1;
    if (dayIndex < 1) {
      return {
        date: new Date(YEAR, month - 1, daysInPreviousMonth + dayIndex),
        isCurrentMonth: false,
      };
    }
    if (dayIndex > daysInMonth) {
      return {
        date: new Date(YEAR, month + 1, dayIndex - daysInMonth),
        isCurrentMonth: false,
      };
    }
    return {
      date: new Date(YEAR, month, dayIndex),
      isCurrentMonth: true,
    };
  });
  return days;
};

const CalendarView: React.FC<CalendarViewProps> = ({ selectedDate, onDateSelect }) => {
  const { events, filters } = useCalendar();
  const holidaysByDate = useMemo(() => {
    const map = new Map<string, typeof events>();
    events.forEach((event) => {
      if (event.type !== 'holiday' || !filters.showHolidays) return;
      const key = dateKey(new Date(event.date));
      map.set(key, [...(map.get(key) ?? []), event]);
    });
    return map;
  }, [events, filters.showHolidays]);

  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selectedDate);

  return (
    <div className="year-calendar" aria-label="Calendário anual de 2027">
      {monthNames.map((monthName, monthIndex) => {
        const days = createMonthDays(monthIndex);
        return (
          <section className="month-card" key={monthName} aria-labelledby={`month-${monthIndex}`}>
            <div className="month-card-header">
              <h2 id={`month-${monthIndex}`}>{monthName}</h2>
              <span>{String(monthIndex + 1).padStart(2, '0')}</span>
            </div>
            <div className="week-labels" aria-hidden="true">
              {weekDays.map((weekDay, index) => (
                <span className={index === 0 || index === 6 ? 'weekend' : ''} key={`${weekDay}-${index}`}>
                  {weekDay}
                </span>
              ))}
            </div>
            <div className="month-days">
              {days.map(({ date, isCurrentMonth }) => {
                const key = dateKey(date);
                const holidays = holidaysByDate.get(key) ?? [];
                const isSelected = key === selectedKey;
                const isToday = key === todayKey;
                const dayClasses = [
                  'year-day',
                  isCurrentMonth ? '' : 'outside-month',
                  date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : '',
                  holidays.length > 0 ? 'has-holiday' : '',
                  isSelected ? 'selected-day' : '',
                  isToday ? 'today-day' : '',
                ].filter(Boolean).join(' ');

                return (
                  <button
                    className={dayClasses}
                    key={key}
                    type="button"
                    onClick={() => onDateSelect(date)}
                    title={holidays.map((holiday) => holiday.title).join(' · ') || undefined}
                    aria-label={`${date.getDate()} de ${monthName}${holidays.length > 0 ? `: ${holidays.map((holiday) => holiday.title).join(', ')}` : ''}`}
                  >
                    <span>{date.getDate()}</span>
                    {holidays.length > 0 && <i aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default CalendarView;
