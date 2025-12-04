import React, { useEffect, useRef } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

/**
 * CodeViewer Component
 * Displays code with syntax highlighting and line highlighting.
 * 
 * @param {string} code - The code content to display
 * @param {string} language - Programming language for syntax highlighting
 * @param {number[]} highlightLines - Array of line numbers to highlight
 * @param {string} fileName - Name of the file being displayed
 * @param {string} className - Additional CSS classes
 */
export default function CodeViewer({ 
  code = '', 
  language = 'javascript', 
  highlightLines = [], 
  fileName = 'code.js',
  className = '' 
}) {
  const containerRef = useRef(null)

  // Auto-scroll to highlighted lines
  useEffect(() => {
    if (highlightLines.length > 0 && containerRef.current) {
      const firstHighlightedLine = Math.min(...highlightLines)
      const lineHeight = 24 // Approximate line height in pixels
      const scrollPosition = (firstHighlightedLine - 3) * lineHeight
      
      containerRef.current.scrollTo({
        top: Math.max(0, scrollPosition),
        behavior: 'smooth'
      })
    }
  }, [highlightLines])

  // Determine language from file extension
  const getLanguage = (fileName) => {
    const ext = fileName.split('.').pop()?.toLowerCase()
    const langMap = {
      'py': 'python',
      'js': 'javascript',
      'jsx': 'jsx',
      'ts': 'typescript',
      'tsx': 'tsx',
      'json': 'json',
      'md': 'markdown',
      'html': 'html',
      'css': 'css',
    }
    return langMap[ext] || language
  }

  // Custom line props for highlighting
  const lineProps = (lineNumber) => {
    const isHighlighted = highlightLines.includes(lineNumber)
    return {
      style: {
        display: 'block',
        backgroundColor: isHighlighted ? 'rgba(0, 245, 212, 0.15)' : 'transparent',
        borderLeft: isHighlighted ? '3px solid #00f5d4' : '3px solid transparent',
        marginLeft: '-1rem',
        paddingLeft: 'calc(1rem - 3px)',
        marginRight: '-1rem',
        paddingRight: '1rem',
        transition: 'background-color 0.3s ease',
      },
    }
  }

  // Custom style overrides
  const customStyle = {
    ...oneDark,
    'pre[class*="language-"]': {
      ...oneDark['pre[class*="language-"]'],
      background: 'transparent',
      margin: 0,
      padding: '1rem',
      fontSize: '14px',
      lineHeight: '1.7',
    },
    'code[class*="language-"]': {
      ...oneDark['code[class*="language-"]'],
      background: 'transparent',
    },
  }

  return (
    <div className={`glass-card overflow-hidden ${className}`}>
      {/* File header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-midnight-700/50">
        {/* Window dots */}
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-coral-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
        </div>
        
        {/* File name */}
        <span className="ml-2 text-sm text-gray-400 font-mono">{fileName}</span>
        
        {/* Highlight indicator */}
        {highlightLines.length > 0 && (
          <span className="ml-auto text-xs text-electric-400 font-mono">
            Lines {highlightLines.join(', ')}
          </span>
        )}
      </div>
      
      {/* Code content */}
      <div 
        ref={containerRef}
        className="code-viewer overflow-auto max-h-[500px] bg-midnight-900/50"
      >
        <SyntaxHighlighter
          language={getLanguage(fileName)}
          style={customStyle}
          showLineNumbers
          wrapLines
          lineProps={lineProps}
          lineNumberStyle={{
            minWidth: '3em',
            paddingRight: '1em',
            color: '#4a5568',
            userSelect: 'none',
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}

