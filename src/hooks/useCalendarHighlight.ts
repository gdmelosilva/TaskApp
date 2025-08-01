import { useState, useEffect, useCallback } from 'react';
interface CalendarHighlight {
  date: string; 
  color: 'primary' | 'secondary';
  startTime: number;
}
export const useCalendarHighlight = () => {
  const [activeHighlights, setActiveHighlights] = useState<CalendarHighlight[]>([]);
  const addHighlight = useCallback((date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    const currentTime = Date.now();
    setActiveHighlights(prev => {
      const withoutExisting = prev.filter(h => h.date !== dateString);
      const existingHighlightCount = prev.length;
      const color: 'primary' | 'secondary' = existingHighlightCount % 2 === 0 ? 'primary' : 'secondary';
      return [...withoutExisting, {
        date: dateString,
        color,
        startTime: currentTime
      }];
    });
  }, []);
  const getHighlightForDate = useCallback((date: Date): CalendarHighlight | null => {
    const dateString = date.toISOString().split('T')[0];
    return activeHighlights.find(h => h.date === dateString) || null;
  }, [activeHighlights]);
  const isDateHighlighted = useCallback((date: Date): boolean => {
    return getHighlightForDate(date) !== null;
  }, [getHighlightForDate]);
  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = Date.now();
      setActiveHighlights(prev => 
        prev.filter(highlight => currentTime - highlight.startTime < 15000) 
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  return {
    addHighlight,
    getHighlightForDate,
    isDateHighlighted,
    activeHighlights
  };
};

