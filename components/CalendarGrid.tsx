'use client'

import { useState, useMemo } from 'react'
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isWithinInterval,
  differenceInDays,
  format
} from 'date-fns'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface CalendarGridProps {
  currentDate: Date
  selectionRange: { start: Date | null; end: Date | null }
  onRangeChange: (start: Date | null, end: Date | null) => void
  hoverDate: Date | null
  setHoverDate: (date: Date | null) => void
  notes: any[]
  showMarkers: boolean
  view: string
  onViewChange: (view: string) => void
  onDateChange: (date: Date) => void
}

const HOLIDAYS: Record<string, string> = {
  // --- Fixed Yearly Globals ---
  '1-1': 'New Year',
  '2-14': 'Valentines',
  '3-8': 'Womens Day',
  '4-22': 'Earth Day',
  '5-1': 'Labor Day',
  '6-21': 'Yoga Day',
  '10-31': 'Halloween',
  '12-25': 'Christmas',
  '12-31': 'NYE',

  // --- Fixed Yearly (India) ---
  '1-26': 'Republic Day',
  '8-15': 'Ind. Day',
  '10-2': 'Gandhi Jayanti',
  '11-14': 'Childrens Day',

  // --- 2026 Specific ---
  '2026-3-4': 'Holi',
  '2026-3-20': 'Eid al-Fitr',
  '2026-3-27': 'Ram Navami',
  '2026-3-31': 'Mahavir J.',
  '2026-4-3': 'Good Friday',
  '2026-4-14': 'Ambedkar J.',
  '2026-8-28': 'Raksha Bandhan',
  '2026-9-4': 'Janmashtami',
  '2026-9-14': 'Ganesh Ch.',
  '2026-10-20': 'Dussehra',
  '2026-11-8': 'Diwali',
  '2026-11-24': 'Guru Nanak J.',

  // --- 2027 Specific ---
  '2027-1-30': 'Shaheed Divas',
  '2027-3-10': 'Eid al-Fitr',
  '2027-3-23': 'Holi',
  '2027-3-26': 'Good Friday',
  '2027-4-14': 'Ambedkar J.',
  '2027-4-16': 'Ram Navami',
  '2027-8-17': 'Raksha Bandhan',
  '2027-8-25': 'Janmashtami',
  '2027-9-5': 'Ganesh Ch.',
  '2027-10-10': 'Dussehra',
  '2027-10-29': 'Diwali',
}

export function CalendarGrid({ 
  currentDate, 
  selectionRange, 
  onRangeChange,
  hoverDate,
  setHoverDate,
  notes,
  showMarkers,
  view,
  onViewChange,
  onDateChange
}: CalendarGridProps) {
  const days = useMemo(() => {
    if (view === 'Week') {
      const weekStart = startOfWeek(currentDate)
      const weekEnd = endOfWeek(currentDate)
      return eachDayOfInterval({ start: weekStart, end: weekEnd })
    }
    
    // Default: Month
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(monthStart)
    const calendarStart = startOfWeek(monthStart)
    const calendarEnd = endOfWeek(monthEnd)
    
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  }, [currentDate, view])

  const handleDateClick = (date: Date) => {
    if (!selectionRange.start || (selectionRange.start && selectionRange.end)) {
      onRangeChange(date, null)
    } else {
      if (date < selectionRange.start) {
        onRangeChange(date, selectionRange.start)
      } else {
        onRangeChange(selectionRange.start, date)
      }
    }
  }

  const getDayStatus = (date: Date) => {
    const { start, end } = selectionRange
    const isStart = start && isSameDay(date, start)
    const isEnd = end && isSameDay(date, end)
    
    let isBetween = false
    if (start && end) {
      isBetween = isWithinInterval(date, { start, end }) && !isStart && !isEnd
    } else if (start && hoverDate) {
      const hStart = start < hoverDate ? start : hoverDate
      const hEnd = start < hoverDate ? hoverDate : start
      isBetween = isWithinInterval(date, { start: hStart, end: hEnd }) && !isSameDay(date, start) && !isSameDay(date, hoverDate)
    }

    const isHoverEnd = hoverDate && isSameDay(date, hoverDate) && selectionRange.start && !selectionRange.end

    return { isStart, isEnd, isBetween, isHoverEnd }
  }

  if (view === 'Year') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 12 }).map((_, i) => {
          const monthDate = new Date(currentDate.getFullYear(), i, 1)
          const monthStart = startOfMonth(monthDate)
          const monthEnd = endOfMonth(monthStart)
          const calendarStart = startOfWeek(monthStart)
          const calendarEnd = endOfWeek(monthEnd)
          const monthDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

          return (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.05, borderColor: 'rgba(124, 58, 237, 0.5)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onDateChange(monthDate)
                onViewChange('Month')
              }}
              className="glass rounded-xl p-3 md:p-4 border border-border flex flex-col gap-2 md:gap-3 cursor-pointer transition-colors hover:bg-muted/50 shadow-lg"
            >
              <h3 className="text-sm font-bold text-primary tracking-wider uppercase">
                {format(monthDate, 'MMMM')}
              </h3>
              
              <div className="grid grid-cols-7 gap-1">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, dayIdx) => (
                  <div key={`${d}-${dayIdx}`} className="text-[10px] text-muted-foreground font-bold text-center">{d}</div>
                ))}
                {monthDays.map((d, dIdx) => (
                  <div 
                    key={dIdx} 
                    className={cn(
                      "text-[10px] text-center p-1 rounded-sm",
                      !isSameMonth(d, monthDate) ? "text-foreground/10" : "text-foreground/80",
                      isSameDay(d, new Date()) && "bg-primary/20 text-primary font-bold border border-primary/30"
                    )}
                  >
                    {format(d, 'd')}
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="w-full glass rounded-2xl shadow-2xl overflow-hidden border-border">
      <div className={cn(
        "grid grid-cols-7 border-b border-border bg-muted/30",
        view === 'Week' && "hidden md:grid"
      )}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-2 md:py-3 text-center text-[10px] md:text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <span className="hidden md:inline">{day}</span>
            <span className="md:hidden">{day.charAt(0)}</span>
          </div>
        ))}
      </div>
      
      <motion.div 
        key={`${view}-${currentDate.toISOString()}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "grid",
          view === 'Week' ? "grid-cols-1 md:grid-cols-7" : "grid-cols-7"
        )}
      >
        {days.map((day, idx) => {
          const { isStart, isEnd, isBetween, isHoverEnd } = getDayStatus(day)
          const isToday = isSameDay(day, new Date())
          const isCurrentMonth = isSameMonth(day, currentDate)
          
          const hKeyFixed = `${day.getMonth() + 1}-${day.getDate()}`;
          const hKeyFull = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
          const holiday = HOLIDAYS[hKeyFull] || HOLIDAYS[hKeyFixed];
          
          return (
            <motion.div 
              key={day.toISOString()}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.005 }}
              onClick={() => handleDateClick(day)}
              onMouseEnter={() => setHoverDate(day)}
              onMouseLeave={() => setHoverDate(null)}
              className={cn(
                "relative h-16 md:h-20 border-r border-b border-border cursor-pointer transition-colors group",
                !isCurrentMonth && view === 'Month' && "bg-muted/5 text-muted-foreground/50",
                "hover:bg-accent/50",
                idx % 7 === 6 && "border-r-0",
                view === 'Week' && "h-24 md:h-32" // Make week view cells taller
              )}
            >
              {/* Range Highlight Background */}
              {(isBetween || isStart || isEnd || isHoverEnd) && (
                <motion.div 
                  layoutId="range-highlight"
                  className={cn(
                    "absolute inset-y-2 inset-x-0 z-0",
                    isBetween && "bg-primary/20",
                    isStart && "bg-primary rounded-l-2xl left-2 overflow-hidden shadow-[0_0_20px_rgba(124,58,237,0.5)]",
                    isEnd && "bg-primary rounded-r-2xl right-2 overflow-hidden shadow-[0_0_20px_rgba(124,58,237,0.5)]",
                    isHoverEnd && !isEnd && "bg-primary/40 rounded-r-2xl right-2",
                    isStart && isEnd && "rounded-2xl"
                  )} 
                >
                  {/* Inner Glow for Range Ends */}
                  {(isStart || isEnd) && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent" />
                  )}
                </motion.div>
              )}

              {/* Note Highlight Background */}
              {showMarkers && notes.some(n => {
                const dayMonthMatch = n.start && n.start.getDate() === day.getDate() && n.start.getMonth() === day.getMonth();
                const isRecurringBirthday = n.isBirthday && dayMonthMatch;
                
                return isRecurringBirthday || 
                  (n.start && isSameDay(n.start, day)) || 
                  (n.end && isSameDay(n.end, day)) ||
                  (n.start && n.end && isWithinInterval(day, { start: n.start, end: n.end }));
              }) && (
                <div className="absolute inset-2 z-0 bg-primary/5 rounded-lg border border-primary/20 backdrop-blur-sm" />
              )}

              {/* Date & Holiday Container */}
              <div className={cn("absolute top-1.5 left-1.5 md:top-3 md:left-3 z-10 flex flex-col items-start gap-1")}>
                <div className="flex items-center gap-2">
                  <motion.div 
                    whileHover={{ scale: 1.15, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className={cn(
                      "w-6 h-6 md:w-8 md:h-8 flex items-center justify-center rounded-full text-xs md:text-sm font-bold transition-all",
                      (isStart || isEnd) ? "bg-primary text-primary-foreground shadow-lg" : isToday ? "text-primary bg-primary/10 border border-primary/30" : "text-foreground/90 group-hover:text-foreground",
                      !isCurrentMonth && view === 'Month' && "text-foreground/20"
                    )}
                  >
                    {format(day, 'd')}
                  </motion.div>
                  {view === 'Week' && (
                    <div className="flex flex-col">
                      <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider opacity-60">
                        {format(day, 'EEEE')}
                      </span>
                      <span className="text-[10px] opacity-40 font-normal hidden md:inline">{format(day, 'MMM')}</span>
                    </div>
                  )}
                </div>

                {/* Mobile Holiday Marker (below date) */}
                {holiday && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={cn(
                      "md:hidden text-[6px] font-bold uppercase tracking-tighter px-1 rounded border leading-none z-20",
                      view === 'Month' ? "max-w-[35px] truncate" : "max-w-none",
                      holiday.toLowerCase().includes('holi') || holiday.toLowerCase().includes('diwali') 
                        ? "text-orange-500/80 bg-orange-500/10 border-orange-500/20"
                        : "text-yellow-500/80 bg-yellow-500/10 border-yellow-500/20"
                    )}
                  >
                    {holiday}
                  </motion.div>
                )}
              </div>

              {/* Desktop Holiday Marker (top right) */}
              {holiday && (
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    "hidden md:block absolute top-2 right-2 text-[8px] font-bold uppercase tracking-tighter px-1 rounded border leading-none z-20",
                    view === 'Month' ? "max-w-none" : "max-w-none",
                    holiday.toLowerCase().includes('holi') || holiday.toLowerCase().includes('diwali') 
                      ? "text-orange-500/80 bg-orange-500/10 border-orange-500/20"
                      : "text-yellow-500/80 bg-yellow-500/10 border-yellow-500/20"
                  )}
                >
                  {holiday}
                </motion.div>
              )}

              {/* Range End Icons */}
              {isStart && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute bottom-2 left-2 z-20 text-muted-foreground/50">
                  <div className="h-1 w-1 rounded-full bg-foreground shadow-[0_0_5px_currentColor]" />
                </motion.div>
              )}
              {isEnd && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute bottom-2 right-2 z-20 text-muted-foreground/50">
                   <div className="h-1 w-1 rounded-full bg-foreground shadow-[0_0_5px_currentColor]" />
                </motion.div>
              )}

              {/* Range Duration Label */}
              {isEnd && selectionRange.start && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-20 bg-primary text-[10px] text-white px-2 py-0.5 rounded-full shadow-lg">
                  {differenceInDays(selectionRange.end!, selectionRange.start) + 1} days
                </div>
              )}
              
              {/* Note/Event Markers */}
              <div className="absolute bottom-3 right-3 flex gap-0.5">
                {showMarkers && notes.some(n => 
                  (n.start && isSameDay(n.start, day)) || 
                  (n.end && isSameDay(n.end, day)) ||
                  (n.start && n.end && isWithinInterval(day, { start: n.start, end: n.end }))
                ) && (
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}
