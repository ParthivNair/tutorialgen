import React from 'react'

/**
 * AnimatedCharacter Component
 * A simple CSS-animated character that can talk, point, and idle.
 * 
 * @param {string} animation - Current animation state: 'idle', 'character_talk', 'character_point'
 * @param {string} className - Additional CSS classes
 */
export default function AnimatedCharacter({ animation = 'idle', className = '' }) {
  const isTalking = animation === 'character_talk'
  const isPointing = animation === 'character_point'

  return (
    <div 
      className={`relative ${className} ${isTalking ? 'character-talking' : ''} ${isPointing ? 'character-pointing' : ''}`}
    >
      {/* Character Container */}
      <div className="w-32 h-40 relative animate-float">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-electric-400/20 rounded-full blur-2xl scale-150" />
        
        {/* Body */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-24 bg-gradient-to-b from-lavender-400 to-lavender-500 rounded-t-3xl rounded-b-lg shadow-lg">
          {/* Shirt pattern */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-8 h-8 border-2 border-white/30 rounded-full" />
        </div>
        
        {/* Head */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-16 bg-gradient-to-b from-amber-200 to-amber-300 rounded-full shadow-lg">
          {/* Eyes */}
          <div className="absolute top-5 left-3 flex gap-4 character-eyes">
            <div className="w-2.5 h-3 bg-midnight-900 rounded-full" />
            <div className="w-2.5 h-3 bg-midnight-900 rounded-full" />
          </div>
          
          {/* Mouth */}
          <div 
            className={`character-mouth absolute bottom-4 left-1/2 -translate-x-1/2 ${
              isTalking ? 'w-4 h-3 rounded-full' : 'w-3 h-1.5 rounded-full'
            } bg-coral-500 transition-all duration-100`}
          />
          
          {/* Hair */}
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-14 h-8 bg-midnight-700 rounded-t-full" />
        </div>
        
        {/* Left Arm */}
        <div className="absolute bottom-8 -left-2 w-4 h-12 bg-gradient-to-b from-lavender-400 to-lavender-500 rounded-full origin-top" />
        
        {/* Right Arm (pointing) */}
        <div 
          className={`character-arm absolute bottom-8 -right-2 w-4 h-12 bg-gradient-to-b from-lavender-400 to-lavender-500 rounded-full origin-top transition-transform duration-300 ${
            isPointing ? '-rotate-45' : ''
          }`}
        >
          {/* Hand */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 bg-amber-200 rounded-full" />
        </div>
      </div>
      
      {/* Speech indicator */}
      {isTalking && (
        <div className="absolute -right-4 top-4 flex flex-col gap-1">
          <div className="w-2 h-2 bg-electric-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-electric-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-electric-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
      )}
    </div>
  )
}

