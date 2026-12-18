import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, Menu, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import CalendarView from './CalendarView';
import EventList from './EventList';
import FilterPanel from './FilterPanel';
import AddEventDialog from './AddEventDialog';
import BottomNavigation from './BottomNavigation';
import { useCalendar } from '../contexts/CalendarContext';

const CalendarApp = () => {
  const [selectedDate, setSelectedDate] = useState(new Date(2027, 0, 1));
  const [showAddEvent, setShowAddEvent] = useState(false);
  const { events, holidayApiStatus } = useCalendar();

  const holidays = useMemo(
    () => events.filter((event) => event.type === 'holiday' && !event.isOptional),
    [events],
  );
  const optionalHolidays = useMemo(
    () => events.filter((event) => event.type === 'holiday' && event.isOptional),
    [events],
  );

  const formattedSelectedDate = selectedDate.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="calendar-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-lockup">
            <Sheet>
              <SheetTrigger asChild>
                <Button className="icon-button mobile-menu-button" variant="ghost" size="icon" aria-label="Abrir menu">
                  <Menu size={19} />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="menu-sheet">
                <FilterPanel />
              </SheetContent>
            </Sheet>
            <div className="brand-mark"><CalendarDays size={18} /></div>
            <div>
              <p className="brand-name">agenda</p>
              <p className="brand-caption">calendário brasileiro</p>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="api-status">
              <span className={`status-dot ${holidayApiStatus}`} />
              {holidayApiStatus === 'loading' && 'Atualizando feriados'}
              {holidayApiStatus === 'ready' && 'Feriados sincronizados'}
              {holidayApiStatus === 'fallback' && 'Calendário offline'}
            </span>
            <Button className="year-pill" variant="ghost" onClick={() => setSelectedDate(new Date(2027, 0, 1))}>
              2027 <ChevronDown size={15} />
            </Button>
          </div>
        </div>
      </header>

      <main className="calendar-main">
        <section className="intro-row">
          <div>
            <p className="eyebrow"><Sparkles size={14} /> visão anual</p>
            <h1>Calendário <span>2027</span></h1>
            <p className="intro-copy">Todos os feriados nacionais e pontos facultativos em um só lugar.</p>
          </div>
          <div className="year-summary" aria-label="Resumo dos feriados">
            <div>
              <strong>{holidays.length}</strong>
              <span>feriados</span>
            </div>
            <div className="summary-divider" />
            <div>
              <strong>{optionalHolidays.length}</strong>
              <span>pontos facultativos</span>
            </div>
          </div>
        </section>

        <div className="content-layout">
          <section className="calendar-panel">
            <div className="panel-heading">
              <div>
                <p className="panel-kicker">ano completo</p>
                <h2>Feriados de 2027</h2>
              </div>
              <div className="legend" aria-label="Legenda">
                <span><i className="legend-dot holiday-dot" /> feriado</span>
                <span><i className="legend-dot optional-dot" /> facultativo</span>
              </div>
            </div>
            <CalendarView selectedDate={selectedDate} onDateSelect={setSelectedDate} />
          </section>

          <aside className="details-panel">
            <div className="details-date">
              <p>data selecionada</p>
              <h2>{formattedSelectedDate}</h2>
              <span className="selected-year">2027</span>
            </div>
            <div className="details-divider" />
            <div className="details-events">
              <EventList selectedDate={selectedDate} />
            </div>
            <Button className="add-event-button" onClick={() => setShowAddEvent(true)}>
              <Plus size={17} /> adicionar evento
            </Button>
            <div className="details-note">
              <RefreshCw size={14} />
              <span>Os feriados são atualizados automaticamente pela API oficial de calendário.</span>
            </div>
          </aside>
        </div>
      </main>

      <BottomNavigation />
      <AddEventDialog open={showAddEvent} onOpenChange={setShowAddEvent} />
    </div>
  );
};

export default CalendarApp;
