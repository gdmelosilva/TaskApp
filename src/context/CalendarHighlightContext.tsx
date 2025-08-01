import React, { createContext, useContext } from 'react';
import { useCalendarHighlight } from '../hooks/useCalendarHighlight';
interface CalendarHighlightContextType {
  addHighlight: (date: Date) => void;
  getHighlightForDate: (date: Date) => { date: string; color: 'primary' | 'secondary'; startTime: number } | null;
  isDateHighlighted: (date: Date) => boolean;
  activeHighlights: { date: string; color: 'primary' | 'secondary'; startTime: number }[];
}
const CalendarHighlightContext = createContext<CalendarHighlightContextType | null>(null);
export const CalendarHighlightProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const highlightHook = useCalendarHighlight();
  return (
    <CalendarHighlightContext.Provider value={highlightHook}>
      {children}
    </CalendarHighlightContext.Provider>
  );
};
export const useCalendarHighlightContext = () => {
  const context = useContext(CalendarHighlightContext);
  if (!context) {
    throw new Error('useCalendarHighlightContext must be used within a CalendarHighlightProvider');
  }
  return context;
};

