import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
const weekDays = ['DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO'];
const millisecondsInWeek = 7 * 24 * 60 * 60 * 1000;

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const getWeekNumber = (date: Date): number => {
  const yearStart = new Date(Date.UTC(date.getFullYear(), 0, 1));
  const firstSunday = new Date(
    Date.UTC(date.getFullYear(), 0, 1 + ((7 - yearStart.getUTCDay()) % 7)),
  );
  const currentDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

  if (currentDate < firstSunday) {
    return getWeekNumber(new Date(Date.UTC(date.getFullYear() - 1, 11, 31)));
  }

  return Math.floor((currentDate.getTime() - firstSunday.getTime()) / millisecondsInWeek) + 1;
};

const createMonthDays = (month: number): CalendarDay[] => {
  const firstDay = new Date(YEAR, month, 1);
  const daysInMonth = new Date(YEAR, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(YEAR, month, 0).getDate();
  const leadingDays = firstDay.getDay();

  return Array.from({ length: 42 }, (_, index) => {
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
};

const CalendarView: React.FC<CalendarViewProps> = ({ selectedDate, onDateSelect }) => {
  const { events, filters } = useCalendar();
  const currentMonth = selectedDate.getMonth();
  const monthDays = useMemo(() => createMonthDays(currentMonth), [currentMonth]);
  const holidaysByDate = useMemo(() => {
    const map = new Map<string, typeof events>();
    events.forEach((event) => {
      if (event.type !== 'holiday' || !filters.showHolidays) return;
      const key = dateKey(new Date(event.date));
      map.set(key, [...(map.get(key) ?? []), event]);
    });
    return map;
  }, [events, filters.showHolidays]);

  const selectedKey = dateKey(selectedDate);
  const goToMonth = (direction: -1 | 1) => {
    const nextMonth = (currentMonth + direction + 12) % 12;
    onDateSelect(new Date(YEAR, nextMonth, 1));
  };

  const monthHolidays = events.filter((event) => {
    if (event.type !== 'holiday' || !filters.showHolidays) return false;
    const eventDate = new Date(event.date);
    return eventDate.getFullYear() === YEAR && eventDate.getMonth() === currentMonth;
  });

  return (
    <div className="monthly-calendar" aria-label={`Calendário de ${monthNames[currentMonth]} de 2027`}>
      <div className="month-navigation">
        <Button
          className="month-nav-button"
          variant="ghost"
          size="icon"
          onClick={() => goToMonth(-1)}
          aria-label="Mês anterior"
        >
          <ChevronLeft size={22} />
        </Button>
        <div className="month-title">
          <span className="month-title-year">2027</span>
          <h2>{monthNames[currentMonth]}</h2>
          <span className="month-title-count">{String(currentMonth + 1).padStart(2, '0')} / 12</span>
        </div>
        <Button
          className="month-nav-button"
          variant="ghost"
          size="icon"
          onClick={() => goToMonth(1)}
          aria-label="Próximo mês"
        >
          <ChevronRight size={22} />
        </Button>
      </div>

      <div className="calendar-table">
        <div className="calendar-week-header">
          <span className="week-number-header">SEM.</span>
          {weekDays.map((weekDay, index) => (
            <span className={index === 0 || index === 6 ? 'weekend-label' : ''} key={weekDay}>
              {weekDay}
            </span>
          ))}
        </div>
        <div className="calendar-month-grid">
          {monthDays.map(({ date, isCurrentMonth }, index) => {
            const key = dateKey(date);
            const holidays = holidaysByDate.get(key) ?? [];
            const isSelected = key === selectedKey;
            const isSunday = date.getDay() === 0;
            const dayClasses = [
              'monthly-day',
              isCurrentMonth ? '' : 'outside-month',
              isSunday ? 'sunday' : '',
              date.getDay() === 6 ? 'saturday' : '',
              holidays.length > 0 ? 'has-holiday' : '',
              holidays.some((holiday) => holiday.isOptional) ? 'has-optional' : '',
              isSelected ? 'selected-day' : '',
            ].filter(Boolean).join(' ');

            return (
              <React.Fragment key={key}>
                {index % 7 === 0 && (
                  <div className="week-number" aria-label={`Semana ${getWeekNumber(date)}`}>
                    {String(getWeekNumber(date)).padStart(2, '0')}
                  </div>
                )}
                <button
                  className={dayClasses}
                  type="button"
                  onClick={() => onDateSelect(date)}
                  title={holidays.map((holiday) => `${holiday.title}: ${holiday.description}`).join(' · ') || undefined}
                  aria-label={`${date.getDate()} de ${monthNames[date.getMonth()]}${holidays.length > 0 ? `: ${holidays.map((holiday) => holiday.title).join(', ')}` : ''}`}
                >
                  <span className="monthly-day-number">{date.getDate()}</span>
                  {holidays.length > 0 && (
                    <span className="monthly-holiday-name">
                      {holidays[0].title}
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="month-holiday-summary">
        <div className="month-summary-heading">
          <div>
            <p>informações do mês</p>
            <h3>{monthHolidays.length === 0 ? 'Nenhum feriado em ' : 'Feriados de '}{monthNames[currentMonth]}</h3>
          </div>
          <span>{monthHolidays.length} {monthHolidays.length === 1 ? 'data' : 'datas'}</span>
        </div>
        {monthHolidays.length > 0 && (
          <div className="month-holiday-list">
            {monthHolidays.map((holiday) => (
              <button
                className="month-holiday-item"
                type="button"
                key={holiday.id}
                onClick={() => onDateSelect(new Date(holiday.date))}
              >
                <span className="month-holiday-date">{String(new Date(holiday.date).getDate()).padStart(2, '0')}</span>
                <span className="month-holiday-copy">
                  <strong>{holiday.title}</strong>
                  <small>{holiday.description}</small>
                </span>
                <span className={`holiday-type-dot ${holiday.isOptional ? 'optional' : ''}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarView;
