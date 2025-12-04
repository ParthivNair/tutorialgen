# TutorialGen 📚

Generate animated tutorials from any GitHub repository. An AI-powered tool that creates interactive, step-by-step code walkthroughs with **personalized topic selection** and **difficulty levels**.

![TutorialGen MVP](https://img.shields.io/badge/version-MVP-blue)

## Features

- 🎯 **Topic Selection** - Choose which aspects of the codebase to learn about
- 📊 **Difficulty Levels** - Tutorials adapt to beginner, intermediate, or advanced
- 🤖 **AI-Powered Analysis** - LLM analyzes your repository and generates educational content
- ✨ **Animated Character** - Engaging CSS animations guide you through the code
- 📖 **Syntax Highlighting** - Beautiful code display with line-by-line highlighting
- 🎨 **Modern UI** - Dark theme with glass morphism design

## Architecture

```
tutorialgen/
├── backend/              # FastAPI backend
│   ├── main.py          # API server & endpoints
│   ├── github_client.py # GitHub API integration
│   ├── llm_client.py    # OpenAI integration
│   └── requirements.txt
├── frontend/             # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnimatedCharacter.jsx
│   │   │   ├── CodeViewer.jsx
│   │   │   ├── Whiteboard.jsx
│   │   │   ├── Controls.jsx
│   │   │   ├── TopicSelector.jsx  # NEW: Topic & difficulty selection
│   │   │   └── TutorialPlayer.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
├── example_tutorial.json  # Sample tutorial for testing
├── example_analysis.json  # Sample analysis response
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) GitHub Personal Access Token
- (Optional) OpenAI API Key

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables (optional)
export GITHUB_TOKEN=your_github_token_here
export OPENAI_API_KEY=your_openai_api_key_here

# Run the server
python main.py
```

The backend will start at `http://localhost:8000`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will start at `http://localhost:5173`

## Usage Flow

1. **Enter Repository URL** - Paste a GitHub repository URL
2. **Analyze** - Click "Analyze Repository" to fetch and analyze the code
3. **Select Difficulty** - Choose beginner, intermediate, or advanced
4. **Select Topics** - Pick which concepts/files you want to learn about
5. **Generate** - Click "Generate Tutorial" to create your personalized tutorial
6. **Learn** - Navigate through the animated walkthrough

**Tip:** Click "Load Example" to see a demo without API calls.

## API Reference

### `POST /api/analyzeRepo`

Analyze a repository and extract key topics.

**Request Body:**
```json
{
  "repo_url": "https://github.com/username/repo"
}
```

**Response:**
```json
{
  "repo_name": "repo-name",
  "repo_summary": "Brief description of the repository",
  "language": "javascript",
  "files": {
    "path/to/file.js": "file contents..."
  },
  "topics": [
    {
      "id": "unique_id",
      "label": "Topic Name",
      "description": "What this topic covers",
      "category": "concept|file|function|architecture",
      "relevantFiles": ["path/to/file.js"]
    }
  ]
}
```

### `POST /api/generateTutorial`

Generate a tutorial from a GitHub repository.

**Request Body:**
```json
{
  "repo_url": "https://github.com/username/repo",
  "selected_topics": ["Topic 1", "Topic 2"],
  "difficulty": "beginner"
}
```

**Response:**
```json
{
  "title": "Tutorial: repo-name",
  "files": {
    "path/to/file.js": "file contents..."
  },
  "steps": [
    {
      "text": "Explanation text",
      "highlight": {
        "file": "path/to/file.js",
        "lines": [1, 2, 3]
      },
      "animation": "character_talk"
    }
  ]
}
```

**Difficulty Levels:**
- `beginner` - Simple explanations, no jargon, step-by-step
- `intermediate` - Focus on patterns and best practices
- `advanced` - Deep dives, optimizations, trade-offs

**Available Animations:**
- `character_talk` - Character speaking animation
- `character_point` - Character pointing at code
- `whiteboard_arrow` - Draw arrow on whiteboard
- `whiteboard_box` - Draw box on whiteboard
- `code_zoom` - Zoom effect on code section

## JSON Schemas

### Analysis Response

```typescript
interface Topic {
  id: string;                 // Unique identifier
  label: string;              // Display name
  description: string;        // What this topic covers
  category: string;           // "file" | "function" | "concept" | "architecture"
  relevantFiles: string[];    // Related file paths
}

interface AnalysisResponse {
  repo_name: string;
  repo_summary: string;
  language: string;
  files: Record<string, string>;
  topics: Topic[];
}
```

### Tutorial Response

```typescript
interface TutorialStep {
  text: string;               // Explanation text
  highlight: {
    file: string;             // File path
    lines: number[];          // Line numbers to highlight
  };
  animation: string;          // Animation type
}

interface Tutorial {
  title: string;
  files: Record<string, string>;
  steps: TutorialStep[];
}
```

## MVP Constraints

This is an MVP with intentional limitations:

- ✅ Supports JavaScript and Python repositories
- ✅ Analyzes 1-2 key files per repository
- ✅ Topic selection and difficulty levels
- ✅ Simple CSS animations (no Lottie yet)
- ❌ No sandboxed code execution
- ❌ No persistent storage
- ❌ Large repositories may timeout

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | No | GitHub PAT for higher rate limits |
| `OPENAI_API_KEY` | No | OpenAI API key for LLM generation |

**Note:** Without an OpenAI API key, the app generates mock tutorials.

## Development

### Running Both Services

Open two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
source venv/bin/activate
python main.py
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### Testing with Mock Data

The frontend includes a "Load Example" button that loads a pre-defined analysis and tutorial without making API calls. This is useful for UI development.

## Tech Stack

**Backend:**
- FastAPI - Modern Python web framework
- httpx - Async HTTP client
- OpenAI SDK - LLM integration

**Frontend:**
- React 18 - UI library
- Vite - Build tool
- Tailwind CSS - Styling
- react-syntax-highlighter - Code display

## License

MIT License - Feel free to use and modify!
