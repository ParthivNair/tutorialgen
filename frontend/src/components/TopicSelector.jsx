import React from 'react'

/**
 * TopicSelector Component
 * Displays repository analysis results and allows users to select topics and difficulty.
 * 
 * @param {object} analysis - Analysis response from the backend
 * @param {string[]} selectedTopics - Array of selected topic IDs
 * @param {function} onTopicToggle - Callback when a topic is toggled
 * @param {string} difficulty - Current difficulty level
 * @param {function} onDifficultyChange - Callback when difficulty changes
 * @param {function} onGenerate - Callback when user clicks generate
 * @param {function} onBack - Callback to go back
 * @param {boolean} loading - Whether generation is in progress
 */
export default function TopicSelector({
  analysis,
  selectedTopics,
  onTopicToggle,
  difficulty,
  onDifficultyChange,
  onGenerate,
  onBack,
  loading = false
}) {
  const categoryIcons = {
    file: '📄',
    function: '⚡',
    concept: '💡',
    architecture: '🏗️'
  }

  const categoryColors = {
    file: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    function: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    concept: 'bg-electric-400/20 text-electric-400 border-electric-400/30',
    architecture: 'bg-lavender-400/20 text-lavender-400 border-lavender-400/30'
  }

  const difficulties = [
    {
      id: 'beginner',
      label: 'Beginner',
      description: 'Simple explanations, no jargon',
      icon: '🌱'
    },
    {
      id: 'intermediate',
      label: 'Intermediate',
      description: 'Patterns & best practices',
      icon: '🌿'
    },
    {
      id: 'advanced',
      label: 'Advanced',
      description: 'Deep dives & optimizations',
      icon: '🌳'
    }
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back button */}
      <button
        onClick={onBack}
        className="btn-secondary flex items-center gap-2"
        disabled={loading}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Change Repository
      </button>

      {/* Repo Summary Card */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-400 to-lavender-400 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">📦</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white mb-1">{analysis.repo_name}</h2>
            <p className="text-gray-400">{analysis.repo_summary}</p>
            <div className="flex gap-2 mt-3">
              <span className="px-2 py-1 text-xs rounded-full bg-midnight-700 text-gray-300">
                {analysis.language}
              </span>
              <span className="px-2 py-1 text-xs rounded-full bg-midnight-700 text-gray-300">
                {Object.keys(analysis.files).length} files analyzed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Difficulty Selection */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span>🎯</span>
          Select Difficulty Level
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {difficulties.map((diff) => (
            <button
              key={diff.id}
              onClick={() => onDifficultyChange(diff.id)}
              disabled={loading}
              className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                difficulty === diff.id
                  ? 'border-electric-400 bg-electric-400/10'
                  : 'border-white/10 bg-midnight-700/50 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{diff.icon}</span>
                <span className={`font-semibold ${difficulty === diff.id ? 'text-electric-400' : 'text-white'}`}>
                  {diff.label}
                </span>
              </div>
              <p className="text-sm text-gray-400">{diff.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Topic Selection */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span>📚</span>
            Select Topics to Cover
          </h3>
          <span className="text-sm text-gray-400">
            {selectedTopics.length} selected
          </span>
        </div>
        
        <p className="text-sm text-gray-400 mb-4">
          Choose the aspects of the codebase you want to learn about. Select multiple for a comprehensive tutorial.
        </p>

        <div className="space-y-3">
          {analysis.topics.map((topic) => {
            const isSelected = selectedTopics.includes(topic.label)
            const categoryColor = categoryColors[topic.category] || categoryColors.concept
            
            return (
              <button
                key={topic.id}
                onClick={() => onTopicToggle(topic.label)}
                disabled={loading}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                  isSelected
                    ? 'border-electric-400 bg-electric-400/10'
                    : 'border-white/10 bg-midnight-700/30 hover:border-white/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                    isSelected 
                      ? 'border-electric-400 bg-electric-400' 
                      : 'border-gray-500'
                  }`}>
                    {isSelected && (
                      <svg className="w-3 h-3 text-midnight-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-medium ${isSelected ? 'text-electric-400' : 'text-white'}`}>
                        {topic.label}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded-full border ${categoryColor}`}>
                        {categoryIcons[topic.category]} {topic.category}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">{topic.description}</p>
                    {topic.relevantFiles.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {topic.relevantFiles.slice(0, 2).map((file, i) => (
                          <span key={i} className="text-xs text-gray-500 font-mono bg-midnight-800 px-2 py-0.5 rounded">
                            {file}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <button
          onClick={onGenerate}
          disabled={loading || selectedTopics.length === 0}
          className="btn-primary px-8 py-4 text-lg flex items-center gap-3"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating Tutorial...
            </>
          ) : (
            <>
              <span>✨</span>
              Generate Tutorial
              {selectedTopics.length > 0 && (
                <span className="ml-1 px-2 py-0.5 text-sm bg-midnight-900/50 rounded-full">
                  {selectedTopics.length} topics
                </span>
              )}
            </>
          )}
        </button>
      </div>

      {selectedTopics.length === 0 && (
        <p className="text-center text-sm text-gray-500">
          Select at least one topic to generate a tutorial
        </p>
      )}
    </div>
  )
}

