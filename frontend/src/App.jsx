import React, { useState, useEffect } from 'react'
import ArchitectureMap from './components/ArchitectureMap'
import CodeExplorer from './components/CodeExplorer'

// App states
const STATES = {
  INPUT: 'input',
  LOADING: 'loading',
  MAP: 'map',
}

function App() {
  const [appState, setAppState] = useState(STATES.INPUT)
  const [repoUrl, setRepoUrl] = useState('')
  const [architecture, setArchitecture] = useState(null)
  const [selectedCard, setSelectedCard] = useState(null)
  const [drillDownData, setDrillDownData] = useState(null)
  const [error, setError] = useState(null)

  // Handle Escape key to close drill-down
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedCard) {
        handleCloseDrillDown()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedCard])

  // Explore repository
  const handleExplore = async () => {
    if (!repoUrl.trim()) {
      setError('Please enter a GitHub repository URL')
      return
    }

    setAppState(STATES.LOADING)
    setError(null)

    try {
      const response = await fetch('/api/explore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: repoUrl }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Failed to explore repository')
      }

      const data = await response.json()
      setArchitecture(data)
      setAppState(STATES.MAP)
    } catch (err) {
      setError(err.message)
      setAppState(STATES.INPUT)
    }
  }

  // Handle card click - drill down
  const handleCardClick = async (card) => {
    setSelectedCard(card)
    
    if (card.type === 'file') {
      // Load file content if not already in architecture.files
      const content = architecture.files?.[card.data.path]
      
      if (content) {
        setDrillDownData({
          ...card.data,
          content
        })
      } else {
        // Fetch from API
        try {
          const response = await fetch('/api/drilldown', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              repo_url: repoUrl,
              file_path: card.data.path
            })
          })
          
          if (response.ok) {
            const data = await response.json()
            setDrillDownData({
              ...card.data,
              content: data.content,
              functions: data.functions,
              classes: data.classes,
              imports: data.imports
            })
          }
        } catch (err) {
          console.error('Drilldown error:', err)
        }
      }
    } else {
      // For frameworks/databases, show info modal (could expand later)
      setDrillDownData(card.data)
    }
  }

  // Close drill-down
  const handleCloseDrillDown = () => {
    setSelectedCard(null)
    setDrillDownData(null)
  }

  // Reset to input
  const handleReset = () => {
    setAppState(STATES.INPUT)
    setRepoUrl('')
    setArchitecture(null)
    setSelectedCard(null)
    setDrillDownData(null)
    setError(null)
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-400 to-lavender-400 flex items-center justify-center">
                <span className="text-xl">🏗️</span>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-electric-400 to-lavender-400 bg-clip-text text-transparent">
                CodeMap
              </h1>
            </div>
            <p className="text-gray-400">
              Explore any GitHub repository's architecture visually
            </p>
          </div>
          
          {appState === STATES.MAP && (
            <button
              onClick={handleReset}
              className="btn-secondary flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              New Repo
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        {/* Error display */}
        {error && (
          <div className="mb-6 p-4 bg-coral-500/20 border border-coral-500/50 rounded-xl text-coral-400 animate-fade-in">
            {error}
          </div>
        )}

        {/* State: Input */}
        {appState === STATES.INPUT && (
          <div className="glass-card p-6 md:p-8 animate-fade-in">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-2xl font-bold text-white mb-2">
                Explore a Repository
              </h2>
              <p className="text-gray-400 mb-6">
                Enter a GitHub URL to visualize its architecture, frameworks, and file structure
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleExplore()}
                  placeholder="https://github.com/username/repo"
                  className="input-field flex-1"
                />
                <button
                  onClick={handleExplore}
                  className="btn-primary whitespace-nowrap"
                >
                  Explore Architecture
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/10">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-violet-500/20 flex items-center justify-center">
                    <span className="text-2xl">📦</span>
                  </div>
                  <h3 className="font-semibold text-white mb-1">Detect Stack</h3>
                  <p className="text-sm text-gray-400">Automatically identify frameworks, libraries, and databases</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <span className="text-2xl">🗂️</span>
                  </div>
                  <h3 className="font-semibold text-white mb-1">Map Files</h3>
                  <p className="text-sm text-gray-400">Visual cards showing entry points, routes, services, and more</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <span className="text-2xl">💡</span>
                  </div>
                  <h3 className="font-semibold text-white mb-1">Explain Code</h3>
                  <p className="text-sm text-gray-400">Highlight any code to get instant AI explanations</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* State: Loading */}
        {appState === STATES.LOADING && (
          <div className="glass-card p-12 text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-electric-400/20 mb-4">
              <svg className="animate-spin w-8 h-8 text-electric-400" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Mapping Architecture</h3>
            <p className="text-gray-400">Analyzing repository structure, dependencies, and connections...</p>
          </div>
        )}

        {/* State: Architecture Map */}
        {appState === STATES.MAP && architecture && (
          <div className="animate-fade-in">
            {/* Repo Info Header */}
            <div className="glass-card p-5 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-400/20 to-lavender-400/20 flex items-center justify-center">
                  <span className="text-2xl">📁</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{architecture.repo_name}</h2>
                  {architecture.description && (
                    <p className="text-gray-400 text-sm">{architecture.description}</p>
                  )}
                </div>
                <div className="ml-auto flex gap-2">
                  <span className="px-3 py-1 text-sm rounded-full bg-midnight-700 text-gray-300">
                    {architecture.primary_language}
                  </span>
                </div>
              </div>
            </div>

            {/* Architecture Map */}
            <ArchitectureMap
              architecture={architecture}
              onCardClick={handleCardClick}
              dimmed={!!selectedCard}
            />
          </div>
        )}
      </main>

      {/* Drill-down Code Explorer */}
      {selectedCard && drillDownData && selectedCard.type === 'file' && (
        <CodeExplorer
          file={drillDownData}
          content={drillDownData.content}
          onClose={handleCloseDrillDown}
          repoUrl={repoUrl}
        />
      )}

      {/* Framework/Database Info Modal */}
      {selectedCard && drillDownData && (selectedCard.type === 'framework' || selectedCard.type === 'database') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-midnight-900/90 backdrop-blur-sm"
            onClick={handleCloseDrillDown}
          />
          <div className="relative glass-card p-8 max-w-md w-full animate-scale-in text-center">
            <div className="text-6xl mb-4">{drillDownData.icon}</div>
            <h3 className="text-2xl font-bold text-white mb-2 capitalize">{drillDownData.name}</h3>
            <p className="text-gray-400 capitalize mb-6">{drillDownData.type}</p>
            <button
              onClick={handleCloseDrillDown}
              className="btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/10 text-center text-sm text-gray-500">
        <p>CodeMap • Visualize any codebase instantly</p>
      </footer>
    </div>
  )
}

export default App
