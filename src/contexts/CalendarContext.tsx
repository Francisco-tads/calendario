import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  type: 'holiday' | 'commemorative' | 'event' | 'task';
  isOptional?: boolean;
}

interface CalendarFilters {
  showHolidays: boolean;
  showCommemorativeDates: boolean;
  showEvents: boolean;
  showTasks: boolean;
}

type HolidayApiStatus = 'loading' | 'ready' | 'fallback';

interface CalendarContextType {
  events: CalendarEvent[];
  filters: CalendarFilters;
  holidayApiStatus: HolidayApiStatus;
  addEvent: (event: CalendarEvent) => void;
  updateFilters: (newFilters: Partial<CalendarFilters>) => void;
}

interface BrasilApiHoliday {
  date: string;
  name: string;
  type: string;
}

const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

const createHoliday = (
  id: string,
  title: string,
  date: string,
  description: string,
  isOptional = false,
): CalendarEvent => ({
  id,
  title,
  description,
  date: new Date(`${date}T12:00:00`).toISOString(),
  type: 'holiday',
  isOptional,
});

const defaultHolidays2027: CalendarEvent[] = [
  createHoliday('feriado-2027-01-01', 'Confraternização Universal', '2027-01-01', 'Feriado nacional'),
  createHoliday('feriado-2027-02-08', 'Carnaval', '2027-02-08', 'Ponto facultativo', true),
  createHoliday('feriado-2027-02-09', 'Carnaval', '2027-02-09', 'Ponto facultativo', true),
  createHoliday('feriado-2027-02-10', 'Quarta-feira de Cinzas', '2027-02-10', 'Ponto facultativo até 14h', true),
  createHoliday('feriado-2027-03-26', 'Paixão de Cristo', '2027-03-26', 'Feriado nacional'),
  createHoliday('feriado-2027-04-21', 'Tiradentes', '2027-04-21', 'Feriado nacional'),
  createHoliday('feriado-2027-05-01', 'Dia Mundial do Trabalho', '2027-05-01', 'Feriado nacional'),
  createHoliday('feriado-2027-05-27', 'Corpus Christi', '2027-05-27', 'Ponto facultativo', true),
  createHoliday('feriado-2027-09-07', 'Independência do Brasil', '2027-09-07', 'Feriado nacional'),
  createHoliday('feriado-2027-10-12', 'Nossa Senhora Aparecida', '2027-10-12', 'Feriado nacional'),
  createHoliday('feriado-2027-11-02', 'Finados', '2027-11-02', 'Feriado nacional'),
  createHoliday('feriado-2027-11-15', 'Proclamação da República', '2027-11-15', 'Feriado nacional'),
  createHoliday('feriado-2027-11-20', 'Dia da Consciência Negra', '2027-11-20', 'Feriado nacional'),
  createHoliday('feriado-2027-12-25', 'Natal', '2027-12-25', 'Feriado nacional'),
];

const isBrasilApiHoliday = (value: unknown): value is BrasilApiHoliday => {
  if (!value || typeof value !== 'object') return false;
  const holiday = value as Record<string, unknown>;
  return typeof holiday.date === 'string' && typeof holiday.name === 'string';
};

const mergeApiHolidays = (apiHolidays: BrasilApiHoliday[]): CalendarEvent[] => {
  const apiEvents = apiHolidays.map((holiday) =>
    createHoliday(
      `api-${holiday.date}`,
      holiday.name,
      holiday.date,
      holiday.type === 'national' ? 'Feriado nacional' : 'Feriado',
    ),
  );
  const datesFromApi = new Set(apiEvents.map((event) => event.date.slice(0, 10)));
  return [...apiEvents, ...defaultHolidays2027.filter((event) => !datesFromApi.has(event.date.slice(0, 10)))];
};

export const useCalendar = () => {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error('useCalendar must be used within a CalendarProvider');
  }
  return context;
};

interface CalendarProviderProps {
  children: ReactNode;
}

export const CalendarProvider: React.FC<CalendarProviderProps> = ({ children }) => {
  const [events, setEvents] = useState<CalendarEvent[]>(defaultHolidays2027);
  const [holidayApiStatus, setHolidayApiStatus] = useState<HolidayApiStatus>('loading');
  const [filters, setFilters] = useState<CalendarFilters>({
    showHolidays: true,
    showCommemorativeDates: true,
    showEvents: true,
    showTasks: true,
  });

  useEffect(() => {
    const loadHolidays = async () => {
      try {
        const response = await fetch('https://brasilapi.com.br/api/feriados/v1/2027');
        if (!response.ok) throw new Error('Não foi possível carregar os feriados');
        const payload: unknown = await response.json();
        if (!Array.isArray(payload)) throw new Error('Resposta de feriados inválida');
        const apiHolidays = payload.filter(isBrasilApiHoliday);
        if (apiHolidays.length === 0) throw new Error('Nenhum feriado retornado');
        setEvents((currentEvents) => [
          ...mergeApiHolidays(apiHolidays),
          ...currentEvents.filter((event) => event.type !== 'holiday'),
        ]);
        setHolidayApiStatus('ready');
      } catch {
        setHolidayApiStatus('fallback');
      }
    };

    void loadHolidays();
  }, []);

  const addEvent = (event: CalendarEvent) => {
    setEvents((previousEvents) => [...previousEvents, event]);
  };

  const updateFilters = (newFilters: Partial<CalendarFilters>) => {
    setFilters((previousFilters) => ({ ...previousFilters, ...newFilters }));
  };

  return (
    <CalendarContext.Provider value={{ events, filters, holidayApiStatus, addEvent, updateFilters }}>
      {children}
    </CalendarContext.Provider>
  );
};
