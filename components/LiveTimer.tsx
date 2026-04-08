'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function LiveTimer() {
  const [time, setTime] = useState<Date | null>(null)

  useEffect(() => {
    setTime(new Date())
    const interval = setInterval(() => {
      setTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: true 
    })
  }

  if (!time) return (
    <div className="flex items-center gap-3 px-4 py-1.5 bg-card/50 border border-border rounded-full shadow-inner backdrop-blur-md opacity-0">
      <div className="h-2 w-2 rounded-full bg-emerald-500" />
      <span className="text-xs font-mono font-medium tracking-wider">00:00:00 AM</span>
    </div>
  )

  return (
    <div className="flex items-center gap-3 px-4 py-1.5 bg-card/50 border border-border rounded-full shadow-inner backdrop-blur-md">
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [1, 0.7, 1]
        }}
        transition={{ 
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
      />
      <span className="text-xs font-mono font-medium text-foreground tracking-wider">
        {formatTime(time)}
      </span>
    </div>
  )
}
