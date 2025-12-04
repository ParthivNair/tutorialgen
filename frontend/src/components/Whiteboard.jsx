import React, { useEffect, useState } from 'react'

/**
 * Whiteboard Component
 * Displays simple animated visuals like arrows and boxes.
 * 
 * @param {string} animation - Current animation: 'whiteboard_arrow', 'whiteboard_box', 'code_zoom', or null
 * @param {string} className - Additional CSS classes
 */
export default function Whiteboard({ animation = null, className = '' }) {
  const [key, setKey] = useState(0)

  // Reset animation when type changes
  useEffect(() => {
    setKey(prev => prev + 1)
  }, [animation])

  const renderContent = () => {
    switch (animation) {
      case 'whiteboard_arrow':
        return (
          <svg 
            key={key}
            className="whiteboard-arrow w-full h-full" 
            viewBox="0 0 200 100"
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill="#00f5d4"
                />
              </marker>
            </defs>
            <path
              d="M 20 50 Q 100 20 180 50"
              stroke="#00f5d4"
              strokeWidth="3"
              fill="none"
              markerEnd="url(#arrowhead)"
            />
            <text x="100" y="85" textAnchor="middle" fill="#9f7aea" fontSize="12" fontWeight="600">
              Data Flow
            </text>
          </svg>
        )

      case 'whiteboard_box':
        return (
          <svg 
            key={key}
            className="whiteboard-box w-full h-full" 
            viewBox="0 0 200 100"
          >
            <rect
              x="30"
              y="20"
              width="140"
              height="60"
              rx="8"
              stroke="#b794f6"
              strokeWidth="3"
              fill="none"
            />
            <text x="100" y="55" textAnchor="middle" fill="#b794f6" fontSize="14" fontWeight="600">
              Key Concept
            </text>
          </svg>
        )

      case 'code_zoom':
        return (
          <div key={key} className="flex items-center justify-center h-full animate-pulse">
            <div className="flex flex-col items-center gap-3">
              <div className="text-4xl">🔍</div>
              <span className="text-electric-400 text-sm font-medium">Zooming into code...</span>
            </div>
          </div>
        )

      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="flex flex-col items-center gap-2">
              <svg className="w-8 h-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
              <span className="text-xs">Whiteboard</span>
            </div>
          </div>
        )
    }
  }

  return (
    <div className={`glass-card overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-4 py-2 border-b border-white/10 bg-midnight-700/50">
        <span className="text-xs text-gray-400 uppercase tracking-wider">Whiteboard</span>
      </div>
      
      {/* Canvas */}
      <div className="h-32 bg-midnight-900/30">
        {renderContent()}
      </div>
    </div>
  )
}

