import React, { useState, useEffect, useCallback } from 'react'
import AnimatedCharacter from './AnimatedCharacter'
import CodeViewer from './CodeViewer'
import Whiteboard from './Whiteboard'
import Controls from './Controls'

/**
 * TutorialPlayer Component
 * Main component that orchestrates the tutorial playback.
 * 
 * @param {object} tutorial - Tutorial JSON object with title, files, and steps
 * @param {string} className - Additional CSS classes
 */
export default function TutorialPlayer({ tutorial, className = '' }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const steps = tutorial?.steps || []
  const files = tutorial?.files || {}
  const totalSteps = steps.length

  const currentStepData = steps[currentStep] || {}
  const highlightFile = currentStepData.highlight?.file || Object.keys(files)[0]
  const highlightLines = currentStepData.highlight?.lines || []
  const animation = currentStepData.animation || 'idle'
  const stepText = currentStepData.text || ''

  // Navigation handlers
  const goToNext = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      setIsPlaying(false)
    }
  }, [currentStep, totalSteps])

  const goToPrevious = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }, [currentStep])

  const togglePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev)
  }, [])

  // Auto-play functionality
  useEffect(() => {
    if (!isPlaying) return

    const timer = setTimeout(() => {
      goToNext()
    }, 5000) // 5 seconds per step

    return () => clearTimeout(timer)
  }, [isPlaying, currentStep, goToNext])

  // Determine which whiteboard animation to show
  const getWhiteboardAnimation = () => {
    if (animation === 'whiteboard_arrow' || animation === 'whiteboard_box' || animation === 'code_zoom') {
      return animation
    }
    return null
  }

  if (!tutorial || steps.length === 0) {
    return (
      <div className={`glass-card p-8 text-center ${className}`}>
        <p className="text-gray-400">No tutorial loaded</p>
      </div>
    )
  }

  return (
    <div className={`${className}`}>
      {/* Tutorial Title */}
      <h2 className="text-2xl font-bold text-white mb-6 animate-fade-in">
        {tutorial.title}
      </h2>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Left column: Character + Explanation */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          {/* Animated Character */}
          <div className="glass-card p-6 flex items-center justify-center">
            <AnimatedCharacter animation={animation} />
          </div>

          {/* Explanation text */}
          <div className="glass-card p-5 flex-1">
            <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-2">
              Explanation
            </h3>
            <p 
              key={currentStep}
              className="text-gray-200 leading-relaxed animate-slide-up"
            >
              {stepText}
            </p>
          </div>

          {/* Whiteboard */}
          <Whiteboard animation={getWhiteboardAnimation()} />
        </div>

        {/* Right column: Code Viewer */}
        <div className="lg:col-span-2">
          <CodeViewer
            code={files[highlightFile] || '// No code available'}
            fileName={highlightFile}
            highlightLines={highlightLines}
            className="h-full"
          />
        </div>
      </div>

      {/* Controls */}
      <Controls
        currentStep={currentStep}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        onPrevious={goToPrevious}
        onNext={goToNext}
        onPlayPause={togglePlayPause}
      />
    </div>
  )
}

