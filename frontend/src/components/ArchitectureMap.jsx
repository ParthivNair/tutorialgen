import React from 'react'

/**
 * ArchitectureMap Component
 * Visual map of repository architecture showing frameworks, databases, and file groups.
 */
export default function ArchitectureMap({ 
  architecture, 
  onCardClick,
  dimmed = false 
}) {
  const categoryConfig = {
    frameworks: { 
      title: "Frameworks & Libraries", 
      color: "from-violet-500 to-purple-600",
      bgColor: "bg-violet-500/10",
      borderColor: "border-violet-500/30"
    },
    databases: { 
      title: "Data & Storage", 
      color: "from-emerald-500 to-teal-600",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/30"
    },
    entry_points: { 
      title: "Entry Points", 
      color: "from-amber-500 to-orange-600",
      bgColor: "bg-amber-500/10",
      borderColor: "border-amber-500/30"
    },
    api_routes: { 
      title: "API Routes", 
      color: "from-blue-500 to-cyan-600",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/30"
    },
    components: { 
      title: "Components", 
      color: "from-pink-500 to-rose-600",
      bgColor: "bg-pink-500/10",
      borderColor: "border-pink-500/30"
    },
    services: { 
      title: "Services", 
      color: "from-indigo-500 to-blue-600",
      bgColor: "bg-indigo-500/10",
      borderColor: "border-indigo-500/30"
    },
    utilities: { 
      title: "Utilities", 
      color: "from-gray-500 to-slate-600",
      bgColor: "bg-gray-500/10",
      borderColor: "border-gray-500/30"
    },
    configs: { 
      title: "Configuration", 
      color: "from-yellow-500 to-amber-600",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/30"
    },
    other_files: { 
      title: "Other Files", 
      color: "from-slate-500 to-gray-600",
      bgColor: "bg-slate-500/10",
      borderColor: "border-slate-500/30"
    }
  }

  const renderFrameworkCard = (item) => (
    <button
      key={item.name}
      onClick={() => onCardClick({ type: 'framework', data: item })}
      className={`p-4 rounded-xl border transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-violet-500/20 focus:outline-none focus:ring-2 focus:ring-violet-400/50 ${
        categoryConfig.frameworks.bgColor
      } ${categoryConfig.frameworks.borderColor} ${dimmed ? 'opacity-30' : ''}`}
    >
      <div className="text-3xl mb-2">{item.icon}</div>
      <div className="font-semibold text-white capitalize">{item.name}</div>
      <div className="text-xs text-gray-400 capitalize">{item.type}</div>
    </button>
  )

  const renderDatabaseCard = (item) => (
    <button
      key={item.name}
      onClick={() => onCardClick({ type: 'database', data: item })}
      className={`p-4 rounded-xl border transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 ${
        categoryConfig.databases.bgColor
      } ${categoryConfig.databases.borderColor} ${dimmed ? 'opacity-30' : ''}`}
    >
      <div className="text-3xl mb-2">{item.icon}</div>
      <div className="font-semibold text-white capitalize">{item.name}</div>
      <div className="text-xs text-gray-400 capitalize">{item.type}</div>
    </button>
  )

  const renderFileCard = (file, category) => {
    const config = categoryConfig[category]
    return (
      <button
        key={file.path}
        onClick={() => onCardClick({ type: 'file', data: file })}
        className={`p-4 rounded-xl border text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-electric-400/50 ${
          config.bgColor
        } ${config.borderColor} ${dimmed ? 'opacity-30' : ''}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="font-medium text-white truncate">{file.name}</div>
            <div className="text-xs text-gray-400 truncate">{file.path}</div>
          </div>
          <div className="text-xs text-gray-500">{file.line_count} lines</div>
        </div>
        
        {/* Quick stats */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {file.functions?.length > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-black/20 text-gray-300">
              {file.functions.length} fn
            </span>
          )}
          {file.classes?.length > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-black/20 text-gray-300">
              {file.classes.length} class
            </span>
          )}
          {file.imports?.length > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-black/20 text-gray-300">
              {file.imports.length} imports
            </span>
          )}
        </div>
      </button>
    )
  }

  const renderSection = (key, items, isFileSection = true) => {
    if (!items || items.length === 0) return null
    
    const config = categoryConfig[key]
    if (!config) return null

    return (
      <div key={key} className="mb-8">
        <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2`}>
          <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${config.color}`} />
          {config.title}
          <span className="text-sm font-normal text-gray-500">({items.length})</span>
        </h3>
        <div className={`grid gap-3 ${
          isFileSection 
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' 
            : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
        }`}>
          {items.map(item => 
            isFileSection 
              ? renderFileCard(item, key)
              : key === 'frameworks' 
                ? renderFrameworkCard(item)
                : renderDatabaseCard(item)
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`transition-all duration-500 ${dimmed ? 'pointer-events-none' : ''}`}>
      {/* Tech Stack Overview */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          <span className="text-3xl">🏗️</span>
          Architecture Overview
        </h2>
        
        {/* Frameworks and Databases in one row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Frameworks */}
          {architecture.frameworks?.length > 0 && (
            <div className={`glass-card p-5 ${dimmed ? 'opacity-30' : ''}`}>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Frameworks & Libraries
              </h3>
              <div className="flex flex-wrap gap-3">
                {architecture.frameworks.map(renderFrameworkCard)}
              </div>
            </div>
          )}
          
          {/* Databases */}
          {architecture.databases?.length > 0 && (
            <div className={`glass-card p-5 ${dimmed ? 'opacity-30' : ''}`}>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Data & Storage
              </h3>
              <div className="flex flex-wrap gap-3">
                {architecture.databases.map(renderDatabaseCard)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* File Groups */}
      <div className="space-y-2">
        {renderSection('entry_points', architecture.entry_points)}
        {renderSection('api_routes', architecture.api_routes)}
        {renderSection('components', architecture.components)}
        {renderSection('services', architecture.services)}
        {renderSection('utilities', architecture.utilities)}
        {renderSection('configs', architecture.configs)}
        {renderSection('other_files', architecture.other_files)}
      </div>

      {/* Connection lines could go here in future */}
    </div>
  )
}

