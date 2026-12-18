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

const holidayExplanations: Record<string, string> = {
  '2027-01-01': 'Celebra o início de um novo ano.',
  '2027-02-08': 'Festa popular brasileira; ponto facultativo para órgãos públicos.',
  '2027-02-09': 'Terça-feira de Carnaval; ponto facultativo para órgãos públicos.',
  '2027-02-10': 'Marca o início da Quaresma; ponto facultativo até as 14h.',
  '2027-03-26': 'Data cristã que recorda a crucificação de Jesus Cristo.',
  '2027-04-21': 'Homenagem a Joaquim José da Silva Xavier, o Tiradentes.',
  '2027-05-01': 'Celebra os trabalhadores e as conquistas sociais do trabalho.',
  '2027-05-27': 'Celebra a Eucaristia; ponto facultativo para órgãos públicos.',
  '2027-09-07': 'Comemora a Independência do Brasil, declarada em 1822.',
  '2027-10-12': 'Celebra Nossa Senhora Aparecida, padroeira do Brasil.',
  '2027-11-02': 'Dia dedicado à memória e à homenagem às pessoas falecidas.',
  '2027-11-15': 'Comemora a Proclamação da República brasileira em 1889.',
  '2027-11-20': 'Valoriza a cultura, a resistência e a história da população negra no Brasil.',
  '2027-12-25': 'Celebra o nascimento de Jesus Cristo.',
};

const defaultHolidays2027: CalendarEvent[] = [
  createHoliday('feriado-2027-01-01', 'Confraternização Universal', '2027-01-01', holidayExplanations['2027-01-01']),
  createHoliday('feriado-2027-02-08', 'Carnaval', '2027-02-08', holidayExplanations['2027-02-08'], true),
  createHoliday('feriado-2027-02-09', 'Carnaval', '2027-02-09', holidayExplanations['2027-02-09'], true),
  createHoliday('feriado-2027-02-10', 'Quarta-feira de Cinzas', '2027-02-10', holidayExplanations['2027-02-10'], true),
  createHoliday('feriado-2027-03-26', 'Paixão de Cristo', '2027-03-26', holidayExplanations['2027-03-26']),
  createHoliday('feriado-2027-04-21', 'Tiradentes', '2027-04-21', holidayExplanations['2027-04-21']),
  createHoliday('feriado-2027-05-01', 'Dia Mundial do Trabalho', '2027-05-01', holidayExplanations['2027-05-01']),
  createHoliday('feriado-2027-05-27', 'Corpus Christi', '2027-05-27', holidayExplanations['2027-05-27'], true),
  createHoliday('feriado-2027-09-07', 'Independência do Brasil', '2027-09-07', holidayExplanations['2027-09-07']),
  createHoliday('feriado-2027-10-12', 'Nossa Senhora Aparecida', '2027-10-12', holidayExplanations['2027-10-12']),
  createHoliday('feriado-2027-11-02', 'Finados', '2027-11-02', holidayExplanations['2027-11-02']),
  createHoliday('feriado-2027-11-15', 'Proclamação da República', '2027-11-15', holidayExplanations['2027-11-15']),
  createHoliday('feriado-2027-11-20', 'Dia da Consciência Negra', '2027-11-20', holidayExplanations['2027-11-20']),
  createHoliday('feriado-2027-12-25', 'Natal', '2027-12-25', holidayExplanations['2027-12-25']),
];

const isBrasilApiHoliday = (value: unknown): value is BrasilApiHoliday => {
  if (!value || typeof value !== 'object') return false;
  const holiday = value as Record<string, unknown>;
  return typeof holiday.date === 'string' && typeof holiday.name === 'string';
};

const mergeApiHolidays = (apiHolidays: BrasilApiHoliday[]): CalendarEvent[] => {
  const apiEvents = apiHolidays.map((holiday) => {
    const localHoliday = defaultHolidays2027.find((event) => event.date.slice(0, 10) === holiday.date);
    return createHoliday(
      `api-${holiday.date}`,
      holiday.name,
      holiday.date,
      localHoliday?.description ?? (holiday.type === 'national'
        ? 'Data reconhecida como feriado nacional no Brasil.'
        : 'Data adotada como feriado no calendário consultado.'),
      localHoliday?.isOptional ?? false,
    );
  });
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
