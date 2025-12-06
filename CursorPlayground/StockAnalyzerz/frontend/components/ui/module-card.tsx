'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface ModuleCardProps {
  title: string
  description: string
  icon: LucideIcon
  gradient: string
  href: string
  className?: string
}

export function ModuleCard({
  title,
  description,
  icon: Icon,
  gradient,
  href,
  className,
}: ModuleCardProps) {
  return (
    <Link href={href}>
      <div
        className={cn(
          'group relative overflow-hidden rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl',
          'bg-gradient-to-br',
          gradient,
          'cursor-pointer',
          className
        )}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Content */}
        <div className="relative z-10">
          <div className="mb-4 flex items-center justify-between">
            <Icon className="h-8 w-8 text-white/90" />
            <div className="h-2 w-2 rounded-full bg-white/60 group-hover:bg-white/90 transition-colors duration-300" />
          </div>

          <h3 className="text-xl font-bold text-white mb-2 group-hover:text-white/95 transition-colors duration-300">
            {title}
          </h3>

          <p className="text-white/80 text-sm leading-relaxed group-hover:text-white/90 transition-colors duration-300">
            {description}
          </p>

          {/* Arrow indicator */}
          <div className="mt-4 flex items-center text-white/70 group-hover:text-white/90 transition-colors duration-300">
            <span className="text-xs font-medium">Explore</span>
            <svg
              className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform duration-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>

        {/* Shine effect */}
        <div className="absolute inset-0 -top-full group-hover:top-0 bg-gradient-to-b from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:translate-y-full" />
      </div>
    </Link>
  )
}