import React, { useState, useEffect, useRef } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

/**
 * LessonViewer Component
 * Teaching stage with contextual code snippets (~20 lines) and step-by-step explanations.
 */
export default function LessonViewer({
  lesson,
  onBack,
  onNextLesson
}) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const codeRef = useRef(null)

  const steps = lesson.steps || []
  const totalSteps = steps.length
  const step = steps[currentStep] || {}
  
  // Get code snippet for current step
  const getCodeSnippet = () => {
    if (!lesson.file_content || !step.code_focus) return { code: '', startLine: 1 }
    
    const lines = lesson.file_content.split('\n')
    const { start_line, end_line } = step.code_focus
    
    // Ensure we have valid line numbers
    const start = Math.max(1, start_line) - 1  // Convert to 0-indexed
    const end = Math.min(lines.length, end_line)
    
    const snippet = lines.slice(start, end).join('\n')
    return { code: snippet, startLine: start_line }
  }

  const { code: codeSnippet, startLine } = getCodeSnippet()

  // Get highlight lines relative to snippet
  const getRelativeHighlights = () => {
    if (!step.code_focus?.highlight_lines) return []
    const { start_line } = step.code_focus
    return step.code_focus.highlight_lines.map(line => line - start_line + 1)
  }

  const relativeHighlights = getRelativeHighlights()

  // Navigation
  const goNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }

  // Auto-play
  useEffect(() => {
    if (!isPlaying) return
    
    const timer = setTimeout(() => {
      if (currentStep < totalSteps - 1) {
        goNext()
      } else {
        setIsPlaying(false)
      }
    }, 6000)

    return () => clearTimeout(timer)
  }, [isPlaying, currentStep, totalSteps])

  // Custom line props for highlighting
  const lineProps = (lineNumber) => {
    const isHighlighted = relativeHighlights.includes(lineNumber)
    return {
      style: {
        display: 'block',
        backgroundColor: isHighlighted ? 'rgba(0, 245, 212, 0.15)' : 'transparent',
        borderLeft: isHighlighted ? '3px solid #00f5d4' : '3px solid transparent',
        marginLeft: '-1rem',
        paddingLeft: 'calc(1rem - 3px)',
        marginRight: '-1rem',
        paddingRight: '1rem',
      },
    }
  }

  // Get language from file extension
  const getLanguage = () => {
    const ext = lesson.file_path?.split('.').pop()?.toLowerCase()
    const langMap = {
      'py': 'python',
      'js': 'javascript',
      'jsx': 'jsx',
      'ts': 'typescript',
      'tsx': 'tsx',
      'json': 'json',
    }
    return langMap[ext] || 'javascript'
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="btn-secondary flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Curriculum
        </button>
        
        {onNextLesson && (
          <button
            onClick={onNextLesson}
            className="btn-secondary flex items-center gap-2"
          >
            Next Topic
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        )}
      </div>

      {/* Lesson Title */}
      <div className="glass-card p-5">
        <h2 className="text-2xl font-bold text-white mb-2">{lesson.title}</h2>
        <p className="text-gray-400">{lesson.introduction}</p>
        <div className="flex items-center gap-3 mt-3 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <span>📄</span>
            <span className="font-mono">{lesson.file_path}</span>
          </span>
          <span>•</span>
          <span>{lesson.total_lines} lines total</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Explanation */}
        <div className="space-y-4">
          {/* Step indicator */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">
                Step <span className="text-electric-400 font-bold">{currentStep + 1}</span> of {totalSteps}
              </span>
              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      i === currentStep 
                        ? 'bg-electric-400 scale-125' 
                        : i < currentStep 
                          ? 'bg-lavender-400' 
                          : 'bg-midnight-600'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="h-1 bg-midnight-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-electric-400 to-lavender-400 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Step content */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-electric-400 text-midnight-900 flex items-center justify-center text-sm font-bold">
                {currentStep + 1}
              </span>
              {step.title}
            </h3>
            
            <p className="text-gray-300 leading-relaxed mb-4">
              {step.explanation}
            </p>
            
            {step.key_takeaway && (
              <div className="p-4 rounded-lg bg-electric-400/10 border border-electric-400/30">
                <div className="text-xs text-electric-400 uppercase tracking-wider mb-1">Key Takeaway</div>
                <div className="text-gray-200">{step.key_takeaway}</div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={goPrev}
                disabled={currentStep === 0}
                className="btn-secondary flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="btn-primary flex items-center gap-2 min-w-[120px] justify-center"
              >
                {isPlaying ? (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                    </svg>
                    Pause
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    Play
                  </>
                )}
              </button>
              
              <button
                onClick={goNext}
                disabled={currentStep === totalSteps - 1}
                className="btn-secondary flex items-center gap-2"
              >
                Next
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Code */}
        <div className="glass-card overflow-hidden flex flex-col">
          {/* File header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-midnight-700/50">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-coral-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <span className="ml-2 text-sm text-gray-400 font-mono">{lesson.file_path}</span>
            </div>
            <div className="text-xs text-gray-500">
              Lines {step.code_focus?.start_line || 1}-{step.code_focus?.end_line || 20} of {lesson.total_lines}
            </div>
          </div>
          
          {/* Code content */}
          <div ref={codeRef} className="overflow-auto flex-1 bg-midnight-900/50">
            <SyntaxHighlighter
              language={getLanguage()}
              style={oneDark}
              showLineNumbers
              startingLineNumber={startLine}
              wrapLines
              lineProps={lineProps}
              customStyle={{
                background: 'transparent',
                margin: 0,
                padding: '1rem',
                fontSize: '14px',
                lineHeight: '1.7',
              }}
              lineNumberStyle={{
                minWidth: '3em',
                paddingRight: '1em',
                color: '#4a5568',
                userSelect: 'none',
              }}
            >
              {codeSnippet || '// No code to display'}
            </SyntaxHighlighter>
          </div>
          
          {/* Highlight indicator */}
          {relativeHighlights.length > 0 && (
            <div className="px-4 py-2 border-t border-white/10 bg-midnight-700/30 text-xs text-electric-400">
              ✨ Highlighted: Lines {step.code_focus?.highlight_lines?.join(', ')}
            </div>
          )}
        </div>
      </div>

      {/* Summary (shown on last step) */}
      {currentStep === totalSteps - 1 && (
        <div className="glass-card p-6 border border-electric-400/30">
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <span>🎉</span> Lesson Complete!
          </h3>
          <p className="text-gray-300 mb-4">{lesson.summary}</p>
          
          {lesson.next_steps && lesson.next_steps.length > 0 && (
            <div>
              <div className="text-sm text-gray-400 mb-2">Next Steps:</div>
              <ul className="space-y-1">
                {lesson.next_steps.map((step, i) => (
                  <li key={i} className="text-gray-300 flex items-start gap-2">
                    <span className="text-electric-400">→</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

