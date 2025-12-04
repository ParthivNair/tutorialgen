"""LLM client for generating tutorial content using Groq."""
import json
import os
from typing import Optional
from openai import AsyncOpenAI


class LLMClient:
    """Client for generating explanations using Groq (free tier)."""
    
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("GROQ_API_KEY")
        
        if self.api_key:
            # Groq is OpenAI-compatible, just use their base URL
            self.client = AsyncOpenAI(
                api_key=self.api_key,
                base_url="https://api.groq.com/openai/v1"
            )
            # Groq models: llama-3.1-8b-instant (fast), llama-3.3-70b-versatile (smart)
            self.model = "llama-3.1-8b-instant"
        else:
            self.client = None
            self.model = None
    
    async def generate_curriculum_options(
        self,
        repo_name: str,
        readme: Optional[str],
        files: dict[str, dict],
        structure: dict,
        primary_language: str
    ) -> dict:
        """Generate browsable curriculum options at multiple levels."""
        
        # Build context from files
        files_context = ""
        for path, file_data in files.items():
            preview = file_data.get("preview", file_data.get("content", "")[:1500])
            line_count = file_data.get("line_count", 0)
            files_context += f"\n\n=== FILE: {path} ({line_count} lines) ===\n{preview}"
        
        readme_context = f"\n\nREADME:\n{readme[:2000]}" if readme else ""
        
        structure_summary = f"""
Repository Structure:
- Total files: {structure.get('total_files', 0)}
- Total directories: {structure.get('total_dirs', 0)}
- Primary language: {primary_language}
- Complexity: {structure.get('estimated_complexity', 'moderate')}
- Languages found: {', '.join(structure.get('languages', {}).keys())}
"""
        
        prompt = f"""Analyze this {primary_language} repository and create a comprehensive curriculum structure.

Repository: {repo_name}
{structure_summary}
{readme_context}

Files:
{files_context}

Create a multi-level curriculum with browsable learning paths. Return JSON with:

1. "overview" - Brief repo description and what someone can learn
2. "can_teach" - Boolean, is there enough content to create meaningful lessons?
3. "estimated_duration" - How long to complete (e.g., "15-30 minutes")
4. "focus_areas" - Array of high-level areas that can be explored, each with:
   - "id": unique identifier
   - "title": Display name
   - "description": What this covers (1-2 sentences)
   - "difficulty": "beginner" | "intermediate" | "advanced"
   - "estimated_time": e.g., "5 min"
   - "relevant_files": Array of file paths
   - "subtopics": Array of more specific topics within this area, each with:
     - "id", "title", "description", "key_lines" (line numbers in relevant file)
5. "suggested_paths" - 2-3 recommended learning sequences
6. "key_concepts" - Core concepts/terms that will be explained

Make focus_areas comprehensive - include:
- Entry point / How it starts
- Core architecture / Structure
- Key functions / Main logic
- Data flow / How things connect
- Configuration / Setup
- Any patterns used (MVC, etc.)

Return ONLY valid JSON, no markdown."""

        if not self.client:
            return self._generate_mock_curriculum(repo_name, files, structure, primary_language)
        
        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert programming educator who creates comprehensive, well-structured learning curricula."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.6,
                max_tokens=3000
            )
            
            content = response.choices[0].message.content
            try:
                if content.startswith("```"):
                    content = content.split("```")[1]
                    if content.startswith("json"):
                        content = content[4:]
                return json.loads(content)
            except json.JSONDecodeError:
                return self._generate_mock_curriculum(repo_name, files, structure, primary_language)
                
        except Exception as e:
            print(f"LLM curriculum error: {e}")
            return self._generate_mock_curriculum(repo_name, files, structure, primary_language)
    
    def _generate_mock_curriculum(
        self, 
        repo_name: str, 
        files: dict[str, dict], 
        structure: dict,
        primary_language: str
    ) -> dict:
        """Generate mock curriculum when LLM is unavailable."""
        file_list = list(files.keys())
        
        focus_areas = []
        
        # Entry point focus
        entry_files = [f for f in file_list if any(
            f.endswith(p) for p in ["main.py", "index.js", "app.py", "server.js"]
        )]
        if entry_files or file_list:
            focus_areas.append({
                "id": "entry_point",
                "title": "Application Entry Point",
                "description": "Understand how the application starts and initializes",
                "difficulty": "beginner",
                "estimated_time": "5 min",
                "relevant_files": entry_files or file_list[:1],
                "subtopics": [
                    {"id": "imports", "title": "Dependencies & Imports", "description": "What libraries and modules are used", "key_lines": [1, 10]},
                    {"id": "init", "title": "Initialization", "description": "How the app bootstraps", "key_lines": [10, 25]}
                ]
            })
        
        # Core logic focus
        core_files = [f for f in file_list if any(
            p in f.lower() for p in ["src/", "lib/", "core/", "api/"]
        )] or file_list
        focus_areas.append({
            "id": "core_logic",
            "title": "Core Application Logic",
            "description": "The main functionality and business logic of the application",
            "difficulty": "intermediate",
            "estimated_time": "10 min",
            "relevant_files": core_files[:3],
            "subtopics": [
                {"id": "functions", "title": "Key Functions", "description": "Main operations and their purposes", "key_lines": [1, 50]},
                {"id": "data_flow", "title": "Data Flow", "description": "How data moves through the system", "key_lines": [20, 40]}
            ]
        })
        
        # Architecture focus
        focus_areas.append({
            "id": "architecture",
            "title": "Project Architecture",
            "description": "How the codebase is organized and why",
            "difficulty": "intermediate",
            "estimated_time": "5 min",
            "relevant_files": file_list[:5],
            "subtopics": [
                {"id": "structure", "title": "File Structure", "description": "Organization of directories and files", "key_lines": []},
                {"id": "patterns", "title": "Design Patterns", "description": "Patterns and conventions used", "key_lines": []}
            ]
        })
        
        # File-specific focuses
        for i, file_path in enumerate(file_list[:3]):
            file_data = files.get(file_path, {})
            line_count = file_data.get("line_count", 50)
            focus_areas.append({
                "id": f"file_{i}",
                "title": file_path.split("/")[-1],
                "description": f"Deep dive into {file_path}",
                "difficulty": "intermediate" if line_count > 50 else "beginner",
                "estimated_time": f"{max(3, line_count // 20)} min",
                "relevant_files": [file_path],
                "subtopics": [
                    {"id": f"file_{i}_overview", "title": "Overview", "description": "Purpose and structure", "key_lines": [1, 20]},
                    {"id": f"file_{i}_detail", "title": "Implementation Details", "description": "How it works", "key_lines": [20, min(50, line_count)]}
                ]
            })
        
        return {
            "overview": f"A {primary_language} project demonstrating common patterns and practices. This tutorial will help you understand the codebase structure and key functionality.",
            "can_teach": len(file_list) > 0,
            "estimated_duration": f"{len(file_list) * 3}-{len(file_list) * 5} minutes",
            "focus_areas": focus_areas,
            "suggested_paths": [
                {
                    "name": "Quick Overview",
                    "description": "Get a high-level understanding",
                    "focus_ids": ["entry_point", "architecture"]
                },
                {
                    "name": "Deep Dive",
                    "description": "Thorough exploration of all components",
                    "focus_ids": [f["id"] for f in focus_areas]
                }
            ],
            "key_concepts": [primary_language, "functions", "modules", "imports"]
        }
    
    async def generate_lesson(
        self,
        repo_name: str,
        focus_area: dict,
        file_content: str,
        file_path: str,
        difficulty: str = "intermediate",
        context: Optional[str] = None
    ) -> dict:
        """Generate a focused lesson for a specific topic with code snippets."""
        
        lines = file_content.split("\n")
        total_lines = len(lines)
        
        prompt = f"""Create a focused lesson about "{focus_area.get('title', 'this code')}" in {file_path}.

Topic: {focus_area.get('title')}
Description: {focus_area.get('description', '')}
Difficulty: {difficulty}
{f'Additional context: {context}' if context else ''}

File content ({total_lines} lines):
```
{file_content}
```

Create a lesson with 3-6 teaching steps. Each step should:
1. Explain ONE concept clearly
2. Reference a specific ~15-20 line block in the code
3. Be appropriate for {difficulty} level

Return JSON:
{{
    "title": "Lesson title",
    "introduction": "Brief intro paragraph",
    "steps": [
        {{
            "title": "Step title",
            "explanation": "Clear explanation (2-4 sentences)",
            "code_focus": {{
                "start_line": 1,
                "end_line": 20,
                "highlight_lines": [5, 6, 7]
            }},
            "key_takeaway": "One sentence summary"
        }}
    ],
    "summary": "Wrap-up paragraph",
    "next_steps": ["What to explore next"]
}}

Make explanations conversational and clear. For {difficulty}:
- beginner: No jargon, explain everything, use analogies
- intermediate: Assume basic knowledge, focus on patterns
- advanced: Technical depth, optimizations, trade-offs

Return ONLY valid JSON."""

        if not self.client:
            return self._generate_mock_lesson(focus_area, file_content, file_path, difficulty)
        
        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert programming tutor who creates clear, focused lessons."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=2000
            )
            
            content = response.choices[0].message.content
            try:
                if content.startswith("```"):
                    content = content.split("```")[1]
                    if content.startswith("json"):
                        content = content[4:]
                return json.loads(content)
            except json.JSONDecodeError:
                return self._generate_mock_lesson(focus_area, file_content, file_path, difficulty)
                
        except Exception as e:
            print(f"LLM lesson error: {e}")
            return self._generate_mock_lesson(focus_area, file_content, file_path, difficulty)
    
    def _generate_mock_lesson(
        self,
        focus_area: dict,
        file_content: str,
        file_path: str,
        difficulty: str
    ) -> dict:
        """Generate mock lesson when LLM is unavailable."""
        lines = file_content.split("\n")
        total_lines = len(lines)
        
        # Create steps that span the file
        steps = []
        chunk_size = min(20, max(10, total_lines // 4))
        
        step_templates = [
            ("Getting Started", "Let's begin by understanding the foundation of this code.", "This sets up the basic structure."),
            ("Core Logic", "Here's where the main functionality is implemented.", "This is the heart of the implementation."),
            ("Key Operations", "These operations handle the primary tasks.", "Understanding these is crucial."),
            ("Putting It Together", "Now let's see how everything connects.", "The pieces work together here.")
        ]
        
        for i, (title, explanation, takeaway) in enumerate(step_templates[:max(2, total_lines // chunk_size)]):
            start = i * chunk_size + 1
            end = min(start + chunk_size - 1, total_lines)
            if start > total_lines:
                break
                
            steps.append({
                "title": title,
                "explanation": f"{explanation} In this section of {file_path}, we can see how the code is structured to handle its responsibilities.",
                "code_focus": {
                    "start_line": start,
                    "end_line": end,
                    "highlight_lines": list(range(start + 2, min(start + 7, end)))
                },
                "key_takeaway": takeaway
            })
        
        return {
            "title": f"Understanding {focus_area.get('title', file_path)}",
            "introduction": f"In this lesson, we'll explore {focus_area.get('description', 'this code')}. We'll break it down step by step to understand how it works.",
            "steps": steps,
            "summary": f"We've covered the key aspects of {file_path}. You should now understand its structure and main functionality.",
            "next_steps": [
                "Try modifying the code to see how changes affect behavior",
                "Explore related files to understand the bigger picture"
            ]
        }
    
    async def explain_code(
        self,
        code: str,
        context: str,
        file_path: str,
        additional_context: Optional[str] = None
    ) -> dict:
        """Explain a selected piece of code."""
        
        # Determine language from file extension
        ext = file_path.split(".")[-1].lower()
        lang_map = {"py": "Python", "js": "JavaScript", "jsx": "React/JSX", "ts": "TypeScript", "tsx": "React/TypeScript"}
        language = lang_map.get(ext, "code")
        
        prompt = f"""Explain this {language} code clearly and concisely.

Selected code:
```
{code}
```

Surrounding context:
```
{context}
```

File: {file_path}
{f'Additional context: {additional_context}' if additional_context else ''}

Provide:
1. A clear explanation of what this code does (2-4 sentences)
2. Key concepts used (list 2-4 programming concepts)
3. Any files this might relate to (based on imports/usage)

Return JSON:
{{
    "explanation": "Clear explanation here",
    "concepts": ["concept1", "concept2"],
    "related_files": ["possible/related/file.js"]
}}

Return ONLY valid JSON."""

        if not self.client:
            return self._generate_mock_explanation(code, file_path, language)
        
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a helpful programming assistant who explains code clearly and concisely."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.5,
                max_tokens=800
            )
            
            content = response.choices[0].message.content
            try:
                if content.startswith("```"):
                    content = content.split("```")[1]
                    if content.startswith("json"):
                        content = content[4:]
                return json.loads(content)
            except json.JSONDecodeError:
                return self._generate_mock_explanation(code, file_path, language)
                
        except Exception as e:
            print(f"LLM explain error: {e}")
            return self._generate_mock_explanation(code, file_path, language)
    
    def _generate_mock_explanation(self, code: str, file_path: str, language: str) -> dict:
        """Generate mock explanation when LLM is unavailable."""
        lines = code.strip().split("\n")
        first_line = lines[0] if lines else ""
        
        # Basic pattern detection for explanation
        explanation = f"This {language} code in {file_path.split('/')[-1]} "
        
        if "import" in first_line or "require" in first_line:
            explanation += "imports dependencies and modules needed for the functionality."
        elif "function" in first_line or "def " in first_line:
            explanation += "defines a function that handles specific logic."
        elif "class" in first_line:
            explanation += "defines a class that encapsulates related data and behavior."
        elif "export" in first_line:
            explanation += "exports functionality to be used by other modules."
        elif "const" in first_line or "let" in first_line or "var" in first_line:
            explanation += "declares variables for storing data."
        else:
            explanation += "implements part of the application logic."
        
        return {
            "explanation": explanation,
            "concepts": ["Variables", "Functions", "Modules"],
            "related_files": []
        }
