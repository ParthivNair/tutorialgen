import React, { useState } from 'react'

/**
 * CurriculumExplorer Component
 * Browsable staging screen where users explore curriculum options at multiple levels.
 */
export default function CurriculumExplorer({
  curriculum,
  onStartLesson,
  onBack,
  loading = false
}) {
  const [selectedFocus, setSelectedFocus] = useState(null)
  const [difficulty, setDifficulty] = useState('all')
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'list'
  const [expandedAreas, setExpandedAreas] = useState(new Set())

  const difficultyColors = {
    beginner: 'bg-green-500/20 text-green-400 border-green-500/30',
    intermediate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    advanced: 'bg-red-500/20 text-red-400 border-red-500/30'
  }

  const difficultyIcons = {
    beginner: '🌱',
    intermediate: '🌿',
    advanced: '🌳'
  }

  // Filter focus areas by difficulty
  const filteredAreas = curriculum.focus_areas.filter(area => 
    difficulty === 'all' || area.difficulty === difficulty
  )

  const toggleExpanded = (areaId) => {
    setExpandedAreas(prev => {
      const newSet = new Set(prev)
      if (newSet.has(areaId)) {
        newSet.delete(areaId)
      } else {
        newSet.add(areaId)
      }
      return newSet
    })
  }

  const handleStartLesson = (focusArea, subtopic = null) => {
    onStartLesson({
      focus: focusArea,
      subtopic: subtopic,
      file: focusArea.relevant_files[0],
      difficulty: focusArea.difficulty
    })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <button
          onClick={onBack}
          disabled={loading}
          className="btn-secondary flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Change Repository
        </button>
      </div>

      {/* Overview Card */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-electric-400 to-lavender-400 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">📚</span>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2">{curriculum.repo_name}</h2>
            <p className="text-gray-300 mb-4">{curriculum.overview}</p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 text-sm rounded-full bg-electric-400/20 text-electric-400 border border-electric-400/30">
                ⏱ {curriculum.estimated_duration}
              </span>
              <span className="px-3 py-1 text-sm rounded-full bg-lavender-400/20 text-lavender-400 border border-lavender-400/30">
                📖 {curriculum.focus_areas.length} topics
              </span>
              {curriculum.key_concepts.slice(0, 3).map((concept, i) => (
                <span key={i} className="px-3 py-1 text-sm rounded-full bg-midnight-700 text-gray-300">
                  {concept}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Suggested Learning Paths */}
      {curriculum.suggested_paths && curriculum.suggested_paths.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Suggested Learning Paths
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {curriculum.suggested_paths.map((path, i) => (
              <button
                key={i}
                onClick={() => {
                  // Select all focus areas in this path
                  const firstFocus = curriculum.focus_areas.find(f => f.id === path.focus_ids[0])
                  if (firstFocus) handleStartLesson(firstFocus)
                }}
                className="p-4 rounded-xl bg-midnight-700/50 border border-white/10 hover:border-electric-400/50 text-left transition-all group"
              >
                <div className="font-semibold text-white group-hover:text-electric-400 transition-colors">
                  {path.name}
                </div>
                <div className="text-sm text-gray-400 mt-1">{path.description}</div>
                <div className="text-xs text-gray-500 mt-2">
                  {path.focus_ids.length} topics
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filter & View Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Difficulty:</span>
          <div className="flex rounded-lg overflow-hidden border border-white/10">
            {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-3 py-1.5 text-sm transition-colors ${
                  difficulty === level
                    ? 'bg-electric-400 text-midnight-900'
                    : 'bg-midnight-700 text-gray-300 hover:bg-midnight-600'
                }`}
              >
                {level === 'all' ? 'All' : `${difficultyIcons[level]} ${level.charAt(0).toUpperCase() + level.slice(1)}`}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">View:</span>
          <div className="flex rounded-lg overflow-hidden border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 transition-colors ${
                viewMode === 'grid' ? 'bg-electric-400 text-midnight-900' : 'bg-midnight-700 text-gray-300'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 transition-colors ${
                viewMode === 'list' ? 'bg-electric-400 text-midnight-900' : 'bg-midnight-700 text-gray-300'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Focus Areas */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <span>🎯</span>
          Choose What to Learn
          <span className="text-sm font-normal text-gray-400">
            ({filteredAreas.length} topics)
          </span>
        </h3>

        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
          {filteredAreas.map((area) => {
            const isExpanded = expandedAreas.has(area.id)
            
            return (
              <div
                key={area.id}
                className={`glass-card overflow-hidden transition-all ${
                  selectedFocus?.id === area.id ? 'ring-2 ring-electric-400' : ''
                }`}
              >
                {/* Main area header */}
                <div 
                  className="p-4 cursor-pointer hover:bg-white/5 transition-colors"
                  onClick={() => toggleExpanded(area.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-white">{area.title}</h4>
                        <span className={`px-2 py-0.5 text-xs rounded-full border ${difficultyColors[area.difficulty]}`}>
                          {difficultyIcons[area.difficulty]} {area.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">{area.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span>⏱ {area.estimated_time}</span>
                        <span>📁 {area.relevant_files.length} file{area.relevant_files.length !== 1 ? 's' : ''}</span>
                        {area.subtopics?.length > 0 && (
                          <span>📋 {area.subtopics.length} subtopic{area.subtopics.length !== 1 ? 's' : ''}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStartLesson(area)
                        }}
                        className="px-3 py-1.5 text-sm bg-electric-400 text-midnight-900 rounded-lg hover:bg-electric-500 transition-colors font-medium"
                      >
                        Start
                      </button>
                      <svg 
                        className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Expanded content - subtopics and files */}
                {isExpanded && (
                  <div className="border-t border-white/10 bg-midnight-800/50">
                    {/* Relevant files */}
                    <div className="p-4 border-b border-white/5">
                      <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Files</div>
                      <div className="flex flex-wrap gap-2">
                        {area.relevant_files.map((file, i) => (
                          <span key={i} className="px-2 py-1 text-xs font-mono bg-midnight-700 text-gray-300 rounded">
                            {file}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Subtopics */}
                    {area.subtopics && area.subtopics.length > 0 && (
                      <div className="p-4">
                        <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Subtopics</div>
                        <div className="space-y-2">
                          {area.subtopics.map((subtopic) => (
                            <button
                              key={subtopic.id}
                              onClick={() => handleStartLesson(area, subtopic)}
                              className="w-full p-3 rounded-lg bg-midnight-700/50 hover:bg-midnight-700 border border-white/5 hover:border-electric-400/30 text-left transition-all group"
                            >
                              <div className="font-medium text-gray-200 group-hover:text-electric-400 transition-colors">
                                {subtopic.title}
                              </div>
                              <div className="text-sm text-gray-500 mt-0.5">{subtopic.description}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Empty state */}
      {filteredAreas.length === 0 && (
        <div className="glass-card p-8 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <div className="text-gray-400">No topics match the selected difficulty level.</div>
          <button
            onClick={() => setDifficulty('all')}
            className="mt-4 text-electric-400 hover:underline"
          >
            Show all topics
          </button>
        </div>
      )}
    </div>
  )
}

