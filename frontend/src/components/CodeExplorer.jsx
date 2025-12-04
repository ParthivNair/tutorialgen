import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

/**
 * CodeExplorer Component
 * Drill-down view showing file content with highlight-to-explain functionality.
 */
export default function CodeExplorer({
  file,
  content,
  onClose,
  onExplain,
  repoUrl
}) {
  const [selection, setSelection] = useState(null)
  const [explainPosition, setExplainPosition] = useState(null)
  const [explanation, setExplanation] = useState(null)
  const [loadingExplanation, setLoadingExplanation] = useState(false)
  const codeRef = useRef(null)
  const containerRef = useRef(null)

  // Get language from file extension
  const getLanguage = () => {
    const ext = file.path?.split('.').pop()?.toLowerCase()
    const langMap = {
      'py': 'python',
      'js': 'javascript',
      'jsx': 'jsx',
      'ts': 'typescript',
      'tsx': 'tsx',
      'json': 'json',
      'md': 'markdown',
      'css': 'css',
      'html': 'html',
    }
    return langMap[ext] || 'javascript'
  }

  // Handle text selection
  const handleMouseUp = useCallback((e) => {
    const selectedText = window.getSelection()?.toString().trim()
    
    if (selectedText && selectedText.length > 0) {
      // Calculate line numbers from selection
      const selection = window.getSelection()
      const range = selection.getRangeAt(0)
      
      // Get the container's bounding rect
      const containerRect = containerRef.current?.getBoundingClientRect()
      
      // Position the explain button away from cursor (top-right of selection)
      const rect = range.getBoundingClientRect()
      
      // Calculate position relative to container
      const buttonX = Math.min(rect.right + 20, containerRect?.right - 150 || rect.right + 20)
      const buttonY = rect.top - 10
      
      // Try to determine line numbers
      const lines = content.split('\n')
      let startLine = 1
      let endLine = 1
      
      // Find which lines contain the selection
      const beforeSelection = content.substring(0, content.indexOf(selectedText))
      startLine = beforeSelection.split('\n').length
      endLine = startLine + selectedText.split('\n').length - 1
      
      setSelection({
        text: selectedText,
        startLine,
        endLine
      })
      
      setExplainPosition({
        x: buttonX,
        y: buttonY
      })
      
      setExplanation(null)
    }
  }, [content])

  // Handle click outside to clear selection
  const handleClick = useCallback((e) => {
    // Don't clear if clicking on the explain button or explanation panel
    if (e.target.closest('.explain-button') || e.target.closest('.explanation-panel')) {
      return
    }
    
    // Clear selection after a small delay to allow button click
    setTimeout(() => {
      const selectedText = window.getSelection()?.toString().trim()
      if (!selectedText) {
        setSelection(null)
        setExplainPosition(null)
        if (!explanation) {
          // Only clear explanation if user explicitly cleared selection
        }
      }
    }, 100)
  }, [explanation])

  // Handle explain button click
  const handleExplain = async () => {
    if (!selection) return
    
    setLoadingExplanation(true)
    
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repo_url: repoUrl,
          file_path: file.path,
          start_line: selection.startLine,
          end_line: selection.endLine,
          context: selection.text
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        setExplanation(data)
      }
    } catch (err) {
      console.error('Explain error:', err)
    } finally {
      setLoadingExplanation(false)
    }
  }

  // Clear explanation
  const clearExplanation = () => {
    setExplanation(null)
    setSelection(null)
    setExplainPosition(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-midnight-900/90 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Main Panel */}
      <div 
        ref={containerRef}
        className="relative w-full max-w-5xl max-h-[90vh] glass-card overflow-hidden flex flex-col animate-scale-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-midnight-800/50">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <button onClick={onClose} className="w-3 h-3 rounded-full bg-coral-400 hover:bg-coral-300" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div>
              <div className="font-medium text-white">{file.name}</div>
              <div className="text-xs text-gray-500">{file.path}</div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">{file.line_count || content.split('\n').length} lines</span>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* File Info Bar */}
        <div className="px-5 py-3 bg-midnight-700/30 border-b border-white/5 flex flex-wrap gap-3">
          {file.functions?.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-purple-400">⚡</span>
              <span className="text-gray-400">{file.functions.length} functions</span>
            </div>
          )}
          {file.classes?.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-blue-400">📦</span>
              <span className="text-gray-400">{file.classes.length} classes</span>
            </div>
          )}
          {file.imports?.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-400">📥</span>
              <span className="text-gray-400">{file.imports.length} imports</span>
            </div>
          )}
          <div className="ml-auto text-xs text-gray-500">
            💡 Highlight any code to explain it
          </div>
        </div>

        {/* Code Content */}
        <div 
          ref={codeRef}
          className="flex-1 overflow-auto"
          onMouseUp={handleMouseUp}
          onClick={handleClick}
        >
          <SyntaxHighlighter
            language={getLanguage()}
            style={oneDark}
            showLineNumbers
            wrapLines={false}
            wrapLongLines={false}
            customStyle={{
              background: 'transparent',
              margin: 0,
              padding: '1rem',
              fontSize: '13px',
              lineHeight: '1.6',
            }}
            codeTagProps={{
              style: {
                fontFamily: 'JetBrains Mono, Fira Code, monospace',
              }
            }}
            lineNumberStyle={{
              minWidth: '3em',
              paddingRight: '1em',
              color: '#4a5568',
              userSelect: 'none',
            }}
          >
            {content}
          </SyntaxHighlighter>
        </div>

        {/* Explain Button (appears on selection) */}
        {selection && explainPosition && !explanation && (
          <button
            className="explain-button fixed z-[60] px-3 py-1.5 bg-electric-400 text-midnight-900 rounded-lg text-sm font-medium shadow-lg shadow-electric-400/30 hover:bg-electric-300 transition-all animate-fade-in flex items-center gap-2"
            style={{
              left: `${explainPosition.x}px`,
              top: `${explainPosition.y}px`,
            }}
            onClick={handleExplain}
            disabled={loadingExplanation}
          >
            {loadingExplanation ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Explaining...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Explain
              </>
            )}
          </button>
        )}

        {/* Explanation Panel */}
        {explanation && (
          <div className="explanation-panel absolute bottom-0 left-0 right-0 bg-midnight-800 border-t border-white/10 p-5 animate-slide-up max-h-[40%] overflow-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="text-electric-400">💡</span>
                Explanation
              </h4>
              <button
                onClick={clearExplanation}
                className="p-1 hover:bg-white/10 rounded transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Selected code */}
            <div className="mb-4 p-3 rounded-lg bg-midnight-900/50 border border-white/5">
              <div className="text-xs text-gray-500 mb-1">
                Lines {selection?.startLine}-{selection?.endLine}
              </div>
              <pre className="text-sm text-gray-300 font-mono overflow-x-auto">
                {explanation.code}
              </pre>
            </div>
            
            {/* Explanation text */}
            <p className="text-gray-300 leading-relaxed mb-4">
              {explanation.explanation}
            </p>
            
            {/* Concepts */}
            {explanation.concepts?.length > 0 && (
              <div className="mb-4">
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Key Concepts</div>
                <div className="flex flex-wrap gap-2">
                  {explanation.concepts.map((concept, i) => (
                    <span 
                      key={i}
                      className="px-2 py-1 text-sm bg-lavender-500/20 text-lavender-400 rounded-lg"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {/* Related files */}
            {explanation.related_files?.length > 0 && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Related Files</div>
                <div className="flex flex-wrap gap-2">
                  {explanation.related_files.map((file, i) => (
                    <span 
                      key={i}
                      className="px-2 py-1 text-sm font-mono bg-midnight-700 text-gray-300 rounded-lg"
                    >
                      {file}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Keyboard hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-gray-500">
        Press <kbd className="px-2 py-0.5 bg-midnight-700 rounded text-gray-400">Esc</kbd> to close
      </div>
    </div>
  )
}

