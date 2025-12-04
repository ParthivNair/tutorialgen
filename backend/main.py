"""FastAPI backend for Architecture Explorer."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import json
import os
from dotenv import load_dotenv

from github_client import GitHubClient
from llm_client import LLMClient
from architecture_analyzer import ArchitectureAnalyzer

load_dotenv()

app = FastAPI(title="TutorialGen - Architecture Explorer", version="3.0.0")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============ Request/Response Models ============

class ExploreRequest(BaseModel):
    repo_url: str


class DrillDownRequest(BaseModel):
    repo_url: str
    file_path: str


class ExplainRequest(BaseModel):
    repo_url: str
    file_path: str
    start_line: int
    end_line: int
    context: Optional[str] = None


class FileInfo(BaseModel):
    path: str
    name: str
    category: str
    line_count: int
    imports: list[str] = []
    exports: list[dict] = []
    functions: list[dict] = []
    classes: list[dict] = []


class Framework(BaseModel):
    name: str
    type: str
    icon: str


class Database(BaseModel):
    name: str
    type: str
    icon: str


class Connection(BaseModel):
    source: str  # renamed from 'from' which is reserved
    target: str  # renamed from 'to'
    type: str


class ArchitectureResponse(BaseModel):
    repo_name: str
    description: Optional[str]
    primary_language: str
    frameworks: list[Framework]
    databases: list[Database]
    entry_points: list[FileInfo]
    api_routes: list[FileInfo]
    components: list[FileInfo]
    services: list[FileInfo]
    utilities: list[FileInfo]
    configs: list[FileInfo]
    other_files: list[FileInfo]
    connections: list[Connection]
    files: dict[str, str]  # Full file contents


class DrillDownResponse(BaseModel):
    file_path: str
    file_name: str
    content: str
    line_count: int
    language: str
    functions: list[dict]
    classes: list[dict]
    imports: list[str]
    exports: list[dict]


class ExplanationResponse(BaseModel):
    code: str
    explanation: str
    concepts: list[str]
    related_files: list[str]


# ============ Endpoints ============

@app.get("/")
async def root():
    return {"message": "Architecture Explorer API v3.0", "endpoints": ["/api/explore", "/api/drilldown", "/api/explain"]}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/api/explore", response_model=ArchitectureResponse)
async def explore_repo(request: ExploreRequest):
    """
    Explore a repository's architecture.
    Returns a map of components, frameworks, databases, and file connections.
    """
    try:
        github_client = GitHubClient()
        analyzer = ArchitectureAnalyzer()
        
        # Parse URL
        owner, repo = github_client.parse_repo_url(request.repo_url)
        
        # Validate repository
        validation = await github_client.validate_repo(owner, repo)
        if not validation.get("valid"):
            raise HTTPException(status_code=404, detail=validation.get("error", "Repository not found"))
        
        # Get file tree
        branch = validation.get("default_branch", "main")
        file_tree = await github_client.get_file_tree(owner, repo, branch)
        
        # Analyze structure to find important files
        structure = github_client.analyze_structure(file_tree)
        
        # Get important file paths - be more aggressive
        important_paths = []
        for cat in ["entry_points", "core", "config"]:
            important_paths.extend(structure.get("categories", {}).get(cat, [])[:10])
        
        # Also add files from important_files
        for f in structure.get("important_files", []):
            if f["path"] not in important_paths:
                important_paths.append(f["path"])
        
        # Dedupe and limit
        important_paths = list(dict.fromkeys(important_paths))[:15]
        
        # Fetch file contents
        files = await github_client.fetch_important_files(owner, repo, important_paths, max_files=15)
        
        # Try to get package.json for framework detection
        package_info = None
        try:
            pkg_content = await github_client.get_file_content(owner, repo, "package.json")
            package_info = json.loads(pkg_content)
        except:
            pass
        
        # Analyze architecture
        architecture = analyzer.analyze_architecture(files, package_info, file_tree)
        
        # Build file contents map
        files_content = {path: data.get("content", "") for path, data in files.items()}
        
        # Determine primary language
        languages = structure.get("languages", {})
        primary_language = max(languages, key=languages.get) if languages else validation.get("language", "Unknown")
        
        return ArchitectureResponse(
            repo_name=validation.get("name", repo),
            description=validation.get("description"),
            primary_language=primary_language,
            frameworks=[Framework(**f) for f in architecture["frameworks"]],
            databases=[Database(**d) for d in architecture["databases"]],
            entry_points=[FileInfo(**f) for f in architecture["entry_points"]],
            api_routes=[FileInfo(**f) for f in architecture["api_routes"]],
            components=[FileInfo(**f) for f in architecture["components"]],
            services=[FileInfo(**f) for f in architecture["services"]],
            utilities=[FileInfo(**f) for f in architecture["utilities"]],
            configs=[FileInfo(**f) for f in architecture["configs"]],
            other_files=[FileInfo(**f) for f in architecture["file_groups"]],
            connections=[
                Connection(source=c["from"], target=c["to"], type=c["type"]) 
                for c in architecture["connections"]
            ],
            files=files_content
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Explore error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/drilldown", response_model=DrillDownResponse)
async def drill_down(request: DrillDownRequest):
    """
    Get detailed information about a specific file for drill-down view.
    """
    try:
        github_client = GitHubClient()
        analyzer = ArchitectureAnalyzer()
        
        # Parse URL
        owner, repo = github_client.parse_repo_url(request.repo_url)
        
        # Fetch file content
        content = await github_client.get_file_content(owner, repo, request.file_path)
        
        # Determine language
        ext = request.file_path.split(".")[-1].lower()
        lang_map = {"py": "python", "js": "javascript", "jsx": "javascript", "ts": "typescript", "tsx": "typescript"}
        language = lang_map.get(ext, ext)
        
        # Extract code elements
        elements = github_client.extract_code_elements(content, language)
        
        return DrillDownResponse(
            file_path=request.file_path,
            file_name=request.file_path.split("/")[-1],
            content=content,
            line_count=len(content.split("\n")),
            language=language,
            functions=elements.get("functions", []),
            classes=elements.get("classes", []),
            imports=[imp["text"] for imp in elements.get("imports", [])],
            exports=elements.get("exports", [])
        )
        
    except Exception as e:
        print(f"Drilldown error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/explain", response_model=ExplanationResponse)
async def explain_code(request: ExplainRequest):
    """
    Explain selected lines of code.
    """
    try:
        github_client = GitHubClient()
        llm_client = LLMClient()
        
        # Parse URL
        owner, repo = github_client.parse_repo_url(request.repo_url)
        
        # Fetch file content
        full_content = await github_client.get_file_content(owner, repo, request.file_path)
        lines = full_content.split("\n")
        
        # Extract the selected lines
        start = max(0, request.start_line - 1)
        end = min(len(lines), request.end_line)
        selected_code = "\n".join(lines[start:end])
        
        # Get surrounding context
        context_start = max(0, start - 5)
        context_end = min(len(lines), end + 5)
        context_code = "\n".join(lines[context_start:context_end])
        
        # Generate explanation
        explanation_data = await llm_client.explain_code(
            code=selected_code,
            context=context_code,
            file_path=request.file_path,
            additional_context=request.context
        )
        
        return ExplanationResponse(
            code=selected_code,
            explanation=explanation_data.get("explanation", ""),
            concepts=explanation_data.get("concepts", []),
            related_files=explanation_data.get("related_files", [])
        )
        
    except Exception as e:
        print(f"Explain error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
