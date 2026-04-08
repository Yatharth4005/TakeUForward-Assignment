'use client'

import { useState } from 'react'
import { setYear, setMonth, getYear } from 'date-fns'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface YearMonthPickerProps {
  currentDate: Date
  onSelect: (date: Date) => void
  onClose: () => void
}

export function YearMonthPicker({ currentDate, onSelect, onClose }: YearMonthPickerProps) {
  const [selectedYear, setSelectedYear] = useState(getYear(currentDate))
  
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const handleMonthClick = (mIdx: number) => {
    const newDate = setMonth(setYear(currentDate, selectedYear), mIdx)
    onSelect(newDate)
    onClose()
  }

  return (
    <>
      <div className="fixed inset-0 w-full h-full z-[90]" onClick={onClose} />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className="absolute top-full mt-2 left-0 z-[100] w-[280px] bg-[#0c0c0c] border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] p-5 backdrop-blur-xl"
      >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Jump to Date</h3>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Year Selector */}
      <div className="flex items-center justify-between mb-4 bg-white/5 rounded-xl p-1 px-2 border border-white/5">
        <button 
          onClick={() => setSelectedYear(prev => prev - 1)}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-lg font-bold text-white leading-none">{selectedYear}</span>
        <button 
          onClick={() => setSelectedYear(prev => prev + 1)}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {months.map((month, idx) => (
          <button
            key={month}
            onClick={() => handleMonthClick(idx)}
            className={cn(
              "py-2 rounded-lg text-xs font-bold transition-all border border-transparent",
              getYear(currentDate) === selectedYear && currentDate.getMonth() === idx
                ? "bg-primary text-white shadow-lg border-primary/30"
                : "bg-white/5 border-white/5 text-muted-foreground hover:text-white hover:bg-white/10"
            )}
          >
            {month}
          </button>
        ))}
      </div>
    </motion.div>
    </>
  )
}
