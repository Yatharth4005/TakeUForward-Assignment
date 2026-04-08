'use client'

import { useState, useEffect } from 'react'
import { addMonths, subMonths } from 'date-fns'
import { HeroSection } from '@/components/HeroSection'
import { CalendarGrid } from '@/components/CalendarGrid'
import { AppSidebar } from '@/components/AppSidebar'
import { YearMonthPicker } from '@/components/YearMonthPicker'
import { LiveTimer } from '@/components/LiveTimer'
import { Calendar as CalendarIcon, Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectionRange, setSelectionRange] = useState<{ start: Date | null; end: Date | null }>({
    start: null,
    end: null
  })
  const [hoverDate, setHoverDate] = useState<Date | null>(null)
  const [view, setView] = useState('Month')
  const [notes, setNotes] = useState<any[]>([])
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const [showMarkers, setShowMarkers] = useState(true)
  const [theme, setTheme] = useState('dark')

  // Handle Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('calendar_theme') || 'dark'
    setTheme(savedTheme)
    document.documentElement.classList.toggle('light', savedTheme === 'light')
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    localStorage.setItem('calendar_theme', newTheme)
    document.documentElement.classList.toggle('light', newTheme === 'light')
  }

  // Load notes on mount
  useEffect(() => {
    const saved = localStorage.getItem('calendar_notes')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        // Convert string dates back to Date objects
        setNotes(parsed.map((n: any) => ({
          ...n,
          start: n.start ? new Date(n.start) : null,
          end: n.end ? new Date(n.end) : null
        })))
      } catch (e) {
        console.error('Failed to load notes', e)
      }
    }
  }, [])

  // Save notes whenever they change
  const saveNotes = (updatedNotes: any[]) => {
    setNotes(updatedNotes)
    localStorage.setItem('calendar_notes', JSON.stringify(updatedNotes))
  }

  const handlePrev = () => {
    if (view === 'Month') setCurrentDate(subMonths(currentDate, 1))
    else if (view === 'Week') {
      const d = new Date(currentDate)
      d.setDate(d.getDate() - 7)
      setCurrentDate(d)
    }
    else if (view === 'Year') {
      const d = new Date(currentDate)
      d.setFullYear(d.getFullYear() - 1)
      setCurrentDate(d)
    }
  }

  const handleNext = () => {
    if (view === 'Month') setCurrentDate(addMonths(currentDate, 1))
    else if (view === 'Week') {
      const d = new Date(currentDate)
      d.setDate(d.getDate() + 7)
      setCurrentDate(d)
    }
    else if (view === 'Year') {
      const d = new Date(currentDate)
      d.setFullYear(d.getFullYear() + 1)
      setCurrentDate(d)
    }
  }

  const handleToday = () => {
    const today = new Date()
    setCurrentDate(today)
  }

  const handleRangeChange = (start: Date | null, end: Date | null) => {
    setSelectionRange({ start, end })
  }

  const handleSaveNote = (noteText: string) => {
    if (!noteText.trim() && !selectionRange.start) return

    let finalStart = selectionRange.start
    let finalEnd = selectionRange.end || selectionRange.start

    // Smart Parsing Fallback: If no date selected, try to find one in the text
    if (!finalStart) {
      const text = noteText.toLowerCase()
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (text.includes('tomorrow')) {
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        finalStart = tomorrow
        finalEnd = tomorrow
      } else if (text.includes('today')) {
        finalStart = today
        finalEnd = today
      } else {
        const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
        for (let i = 0; i < months.length; i++) {
          const monthIndex = text.indexOf(months[i])
          if (monthIndex > -1) {
            const match = text.match(new RegExp(`(\\d{1,2})\\s*${months[i]}|${months[i]}\\s*(\\d{1,2})`))
            if (match) {
              const day = parseInt(match[1] || match[2])
              if (day >= 1 && day <= 31) {
                const year = today.getFullYear()
                const guessedDate = new Date(year, i, day)
                finalStart = guessedDate
                finalEnd = guessedDate
                break
              }
            }
          }
        }
      }
    }

    const newNote = {
      id: Date.now().toString(),
      title: noteText.split('\n')[0].substring(0, 50) || 'Untitled Note',
      content: noteText,
      start: finalStart,
      end: finalEnd,
      isBirthday: noteText.toLowerCase().includes('birthday'),
      createdAt: new Date().toISOString()
    }

    saveNotes([newNote, ...notes])
    // Clear the selection after saving to avoid confusion
    setSelectionRange({ start: null, end: null })
  }

  return (
    <main className="min-h-screen bg-background text-foreground p-4 md:p-8 lg:p-12 font-sans selection:bg-primary/30">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Calendar Main */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Hero Section */}
          <HeroSection 
            view={view}
            currentDate={currentDate}
            onPrevMonth={handlePrev}
            onNextMonth={handleNext}
          />

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              <button 
                onClick={handleToday}
                className="px-6 py-2 glass hover:bg-white/10 border-white/5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
              >
                Today
              </button>

              <button 
                onClick={toggleTheme}
                className="p-2 glass hover:bg-white/10 border-white/5 rounded-xl transition-all shadow-sm active:scale-95 text-muted-foreground hover:text-foreground"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              
              <div className="relative">
                <button 
                  onClick={() => setIsPickerOpen(!isPickerOpen)}
                  className={cn(
                    "p-2 border border-border rounded-xl transition-all shadow-sm active:scale-95",
                    isPickerOpen ? "bg-primary text-white border-primary" : "glass hover:bg-white/10"
                  )}
                >
                  <CalendarIcon className="h-5 w-5" />
                </button>

                <AnimatePresence>
                  {isPickerOpen && (
                    <YearMonthPicker 
                      currentDate={currentDate}
                      onSelect={setCurrentDate}
                      onClose={() => setIsPickerOpen(false)}
                    />
                  )}
                </AnimatePresence>
              </div>

              <LiveTimer />
            </div>

            <div className="glass p-1 rounded-full flex gap-1 shadow-sm border-white/5">
              {['Month', 'Week', 'Year'].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={cn(
                    "px-6 py-1.5 rounded-full text-sm font-semibold transition-all",
                    view === v ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Calendar Grid */}
          <CalendarGrid 
            view={view}
            currentDate={currentDate}
            selectionRange={selectionRange}
            onRangeChange={handleRangeChange}
            hoverDate={hoverDate}
            setHoverDate={setHoverDate}
            notes={notes}
            showMarkers={showMarkers}
            onViewChange={setView}
            onDateChange={setCurrentDate}
          />

    {/* Legend */}
    <div className="flex flex-wrap gap-6 items-center px-4 py-3 bg-card/30 rounded-xl border border-border/50 w-fit">
      <button 
        onClick={() => setSelectionRange({ start: null, end: null })}
        className="flex items-center gap-2 hover:bg-white/5 p-1 rounded-lg transition-colors"
      >
        <div className="h-4 w-4 rounded bg-primary" />
        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Selected Range (Click to Clear)</span>
      </button>
      
      <div className="flex items-center gap-2 p-1">
        <div className="h-4 w-4 rounded bg-primary/30" />
        <span className="text-xs font-medium text-muted-foreground">Preview Range</span>
      </div>

       <button 
        onClick={() => setShowMarkers(!showMarkers)}
        className="flex items-center gap-2 hover:bg-white/5 p-1 rounded-lg transition-colors"
       >
        <div className="h-4 w-4 rounded-full bg-primary" />
        <span className={cn("text-xs font-medium", showMarkers ? "text-muted-foreground" : "text-muted-foreground/30 line-through")}>
           Note Marker ({showMarkers ? 'On' : 'Off'})
        </span>
      </button>

      <button 
        onClick={handleToday}
        className="flex items-center gap-2 hover:bg-white/5 p-1 rounded-lg transition-colors"
      >
        <div className="h-4 w-4 rounded-full border border-primary/50" />
        <span className="text-xs font-medium text-muted-foreground">Today (Jump to)</span>
      </button>
    </div>

        </div>

        {/* Right Column: Sidebar */}
        <div className="lg:col-span-4 h-full">
          <AppSidebar 
            selectionRange={selectionRange}
            onClearRange={() => setSelectionRange({ start: null, end: null })}
            onSaveNote={handleSaveNote}
            notes={notes}
            onDeleteNote={(id) => saveNotes(notes.filter(n => n.id !== id))}
            onTogglePicker={() => setIsPickerOpen(!isPickerOpen)}
          />
        </div>

      </div>

      {/* Footer / Branding */}
      <div className="max-w-[1400px] mx-auto mt-12 py-8 border-t border-border/30 text-center">
        <p className="text-sm text-muted-foreground font-medium">
          Designed for Productivity & Aesthetic Excellence
        </p>
      </div>
    </main>
  )
}
