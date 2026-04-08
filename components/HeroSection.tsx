'use client'

import { useMemo } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface HeroSectionProps {
  currentDate: Date
  onPrevMonth: () => void
  onNextMonth: () => void
  view: string
}

export function HeroSection({ currentDate, onPrevMonth, onNextMonth, view }: HeroSectionProps) {
  const heroImages = [
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&q=80&w=2000",
  ]

  // Pick a "random" image based on the month and year so it changes when month changes
  const imageIndex = useMemo(() => {
    return (currentDate.getMonth() + currentDate.getFullYear()) % heroImages.length
  }, [currentDate.getMonth(), currentDate.getFullYear()])

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-xl shadow-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentDate.toISOString()}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {/* Hero Image */}
          <Image
            src={heroImages[imageIndex]}
            alt="Hero Landscape"
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 933px"
          />
          
          {/* Overlay - Gradient & Glass */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        </motion.div>
      </AnimatePresence>
      
      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between z-10">
        <motion.div 
          key={`${view}-${currentDate.toISOString()}`}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="space-y-1"
        >
          <h1 className="text-5xl font-bold tracking-tight text-white drop-shadow-lg">
            {view === 'Month' && format(currentDate, 'MMMM yyyy')}
            {view === 'Week' && `Week of ${format(currentDate, 'MMM d, yyyy')}`}
            {view === 'Year' && format(currentDate, 'yyyy')}
          </h1>
          <p className="text-lg text-white/80 font-medium drop-shadow-md">
            {view === 'Month' && "Embrace the journey, enjoy the view."}
            {view === 'Week' && "Focus on your immediate goals."}
            {view === 'Year' && "Plan ahead for a successful year."}
          </p>
        </motion.div>

        <div className="flex gap-2">
           <button 
            onClick={onPrevMonth}
            className="p-2 glass-dark rounded-full text-white hover:bg-white/20 transition-colors shadow-lg active:scale-90"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button 
            onClick={onNextMonth}
            className="p-2 glass-dark rounded-full text-white hover:bg-white/20 transition-colors shadow-lg active:scale-90"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Floating Badge */}
      <div className="absolute top-6 left-6 glass-dark p-2 rounded-lg shadow-lg">
        <ImageIcon className="h-5 w-5 text-white/90" />
      </div>
    </div>
  )
}
