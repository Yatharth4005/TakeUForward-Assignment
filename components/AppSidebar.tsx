'use client'

import { useState } from 'react'
import { Edit3, Calendar, Star, Gift, Clock, Save, X } from 'lucide-react'
import { format, isSameDay } from 'date-fns'
import { cn } from '@/lib/utils'

interface AppSidebarProps {
  selectionRange: { start: Date | null; end: Date | null }
  onClearRange: () => void
  onSaveNote: (content: string) => void
  notes: any[]
  onDeleteNote: (id: string) => void
  onTogglePicker?: () => void
}

export function AppSidebar({ selectionRange, onClearRange, onSaveNote, notes, onDeleteNote, onTogglePicker }: AppSidebarProps) {
  const [noteContent, setNoteContent] = useState('')
  
  const hasRange = selectionRange.start && selectionRange.end

  const quickActions = [
    { label: '📅 Meeting', text: 'Schedule Meeting: ' },
    { label: '🚆 Travel', text: 'Travel to: ' },
    { label: '🎂 Birthday', text: "Birthday celebration: " },
    { label: '🚀 Launch', text: 'Project Launch: ' },
  ]

  const handleSave = () => {
    if (noteContent.trim()) {
      onSaveNote(noteContent)
      setNoteContent('')
    }
  }

  return (
    <div className="w-full h-full space-y-6">
      {/* 1. Notes Input Card */}
      <div className="glass p-6 rounded-2xl shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Edit3 className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-lg text-foreground">Capture Note</h3>
          </div>
          <button 
            onClick={handleSave}
            disabled={!noteContent.trim() && !hasRange}
            className="bg-primary text-foreground p-2 px-4 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-30 shadow-lg shadow-primary/20"
          >
            <Save className="h-4 w-4" /> Save
          </button>
        </div>
        
        <textarea 
          placeholder="What's on your mind for these dates?"
          className="w-full h-36 bg-muted/30 border border-white/5 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary/50 outline-none resize-none placeholder:text-muted-foreground/30 text-foreground font-medium shadow-inner"
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
        />

        {/* Quick Actions */}
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">Quick Actions</p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map(action => (
              <button
                key={action.label}
                onClick={() => setNoteContent(prev => action.text + prev)}
                className="px-3 py-2 rounded-xl bg-muted/30 border border-white/5 text-[11px] font-bold hover:bg-primary/20 hover:border-primary/40 transition-all text-muted-foreground hover:text-foreground text-left"
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Date Link Card */}
      <div className={cn(
        "glass p-6 rounded-2xl shadow-xl space-y-4 border-2 transition-all cursor-pointer group",
        hasRange ? "border-primary/40 bg-primary/5" : "border-transparent"
      )}
      onClick={onTogglePicker}
      >
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Selected Dates</p>
          <button 
            onClick={(e) => { e.stopPropagation(); onTogglePicker?.(); }}
            className="text-[10px] font-bold text-primary hover:underline"
          >
            {hasRange ? 'Modify' : 'Select Date'}
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={cn(
            "h-12 w-12 rounded-2xl flex items-center justify-center transition-all",
            hasRange ? "bg-primary text-foreground shadow-xl shadow-primary/30" : "bg-muted/30 text-muted-foreground group-hover:text-foreground"
          )}>
            <Calendar className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
             {hasRange ? (
                <>
                  <p className="text-base font-bold text-foreground truncate">
                    {format(selectionRange.start!, 'MMM d')} – {format(selectionRange.end!, 'MMM d')}
                  </p>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onClearRange(); }}
                    className="text-[10px] font-bold text-primary hover:text-primary/70 transition-colors uppercase tracking-widest mt-1"
                  >
                    Clear Selection
                  </button>
                </>
             ) : (
                <p className="text-sm font-bold text-muted-foreground italic group-hover:text-foreground transition-colors">
                  Tap days on the grid to set the date range...
                </p>
             )}
          </div>
        </div>
      </div>

      {/* 3. Recent Notes */}
      <div className="glass p-6 rounded-2xl shadow-xl space-y-5">
         <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-lg text-foreground">History</h3>
        </div>
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center opacity-30">
               <Clock className="h-8 w-8 mb-2" />
               <p className="text-xs font-bold uppercase tracking-widest">No History</p>
            </div>
          ) : (
            notes.map((item) => (
              <div key={item.id} className="group p-3 glass-dark hover:bg-muted/30 rounded-xl transition-all cursor-pointer border border-white/5 hover:border-primary/30 relative">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground pr-6 truncate">{item.title}</span>
                  <button 
                    onClick={() => onDeleteNote(item.id)}
                    className="absolute right-2 top-2 p-1 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                {item.start && (
                  <p className="text-[10px] font-bold text-primary/70 mt-1 uppercase tracking-wider">
                    {format(new Date(item.start), 'MMM d')}
                    {item.end && !isSameDay(new Date(item.start), new Date(item.end)) && ` – ${format(new Date(item.end), 'MMM d')}`}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="glass p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500" />
          <h3 className="font-semibold text-lg text-foreground">Upcoming Plans</h3>
        </div>
        <div className="space-y-4">
          {notes
            .filter(n => {
              if (!n.start) return false;
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              
              const noteDate = new Date(n.start);
              noteDate.setHours(0, 0, 0, 0);

              // If it's a birthday, it matches if it's "upcoming" in the literal sense 
              // (same day/month this year or next year)
              if (n.isBirthday) {
                const thisYearBirthday = new Date(today.getFullYear(), noteDate.getMonth(), noteDate.getDate());
                const nextYearBirthday = new Date(today.getFullYear() + 1, noteDate.getMonth(), noteDate.getDate());
                return thisYearBirthday >= today || nextYearBirthday >= today; 
                // This is a bit broad, but ensures it shows up.
              }

              return noteDate >= today;
            })
            .sort((a,b) => {
               // Sort logic needs to be smarter for birthdays
               const today = new Date();
               const getDate = (n: any) => {
                 const d = new Date(n.start);
                 if (n.isBirthday) {
                   const thisYear = new Date(today.getFullYear(), d.getMonth(), d.getDate());
                   return thisYear >= today ? thisYear : new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
                 }
                 return d;
               };
               return getDate(a).getTime() - getDate(b).getTime();
            })
            .slice(0, 5)
            .map((note) => {
              const displayDate = (() => {
                const d = new Date(note.start);
                if (note.isBirthday) {
                  const today = new Date();
                  const thisYear = new Date(today.getFullYear(), d.getMonth(), d.getDate());
                  // Return whichever one is currently "relevant" (upcoming)
                  return thisYear >= today ? thisYear : new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
                }
                return d;
              })();
              
              return (
                <div key={note.id} className="group flex items-center gap-4 p-2 hover:bg-muted/30 rounded-xl transition-all cursor-pointer">
                  <div className="h-10 w-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30 group-hover:scale-110 transition-transform">
                    {note.isBirthday ? <Gift className="h-5 w-5 text-primary" /> : <Calendar className="h-5 w-5 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-foreground truncate">{note.title}</h4>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase">{format(displayDate, 'EEEE, MMM d')}</p>
                  </div>
                </div>
              );
            })
          }
          {notes.filter(n => n.start && new Date(n.start) >= new Date(new Date().setHours(0,0,0,0))).length === 0 && (
             <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
              <div className="h-12 w-12 bg-muted/30 rounded-full flex items-center justify-center mb-2">
                <Clock className="h-6 w-6 text-muted-foreground/30" />
              </div>
              <h4 className="text-sm font-bold text-muted-foreground">No upcoming plans</h4>
              <p className="text-[10px] text-muted-foreground/50 px-4">Select a date on the calendar to schedule your next event.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
