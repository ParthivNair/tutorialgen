import React from 'react'

/**
 * Controls Component
 * Navigation controls for the tutorial player.
 * 
 * @param {number} currentStep - Current step index (0-based)
 * @param {number} totalSteps - Total number of steps
 * @param {boolean} isPlaying - Whether autoplay is active
 * @param {function} onPrevious - Callback for previous button
 * @param {function} onNext - Callback for next button
 * @param {function} onPlayPause - Callback for play/pause button
 * @param {string} className - Additional CSS classes
 */
export default function Controls({ 
  currentStep = 0, 
  totalSteps = 0, 
  isPlaying = false,
  onPrevious,
  onNext,
  onPlayPause,
  className = '' 
}) {
  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === totalSteps - 1

  return (
    <div className={`glass-card p-4 ${className}`}>
      {/* Progress bar */}
      <div className="progress-bar mb-4">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {/* Step indicator */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-400">
          Step <span className="text-electric-400 font-semibold">{currentStep + 1}</span> of {totalSteps}
        </span>
        
        {/* Step dots */}
        <div className="flex gap-1.5">
          {Array.from({ length: totalSteps }).map((_, index) => (
            <div 
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentStep 
                  ? 'bg-electric-400 scale-125' 
                  : index < currentStep 
                    ? 'bg-lavender-400' 
                    : 'bg-midnight-600'
              }`}
            />
          ))}
        </div>
      </div>
      
      {/* Control buttons */}
      <div className="flex items-center justify-center gap-3">
        {/* Previous button */}
        <button 
          onClick={onPrevious}
          disabled={isFirstStep}
          className="btn-secondary flex items-center gap-2"
          aria-label="Previous step"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Previous</span>
        </button>
        
        {/* Play/Pause button */}
        <button 
          onClick={onPlayPause}
          className="btn-primary flex items-center gap-2 min-w-[120px] justify-center"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
              </svg>
              <span>Pause</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span>Play</span>
            </>
          )}
        </button>
        
        {/* Next button */}
        <button 
          onClick={onNext}
          disabled={isLastStep}
          className="btn-secondary flex items-center gap-2"
          aria-label="Next step"
        >
          <span className="hidden sm:inline">Next</span>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

