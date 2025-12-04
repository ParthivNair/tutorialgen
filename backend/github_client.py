"""GitHub API client for fetching repository information."""
import httpx
import base64
from typing import Optional
import os
import re


class GitHubClient:
    """Client for interacting with GitHub API."""
    
    BASE_URL = "https://api.github.com"
    
    # File patterns for identifying important files
    IMPORTANT_PATTERNS = {
        "entry_points": [
            "main.py", "app.py", "index.js", "index.ts", "server.js", "server.ts",
            "main.js", "main.ts", "run.py", "__main__.py", "cli.py"
        ],
        "config": [
            "package.json", "setup.py", "pyproject.toml", "requirements.txt",
            "tsconfig.json", "webpack.config.js", "vite.config.js", ".env.example"
        ],
        "core": [
            "api", "routes", "controllers", "services", "models", "utils", "lib",
            "core", "src", "components", "views", "handlers"
        ],
        "tests": ["test", "tests", "spec", "__tests__"]
    }
    
    def __init__(self, token: Optional[str] = None):
        self.token = token or os.getenv("GITHUB_TOKEN")
        self.headers = {
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "TutorialGen-MVP"
        }
        if self.token:
            self.headers["Authorization"] = f"Bearer {self.token}"
    
    def parse_repo_url(self, url: str) -> tuple[str, str]:
        """Parse GitHub URL to extract owner and repo name."""
        url = url.rstrip("/")
        if url.endswith(".git"):
            url = url[:-4]
        
        # Handle various URL formats
        if "github.com" in url:
            parts = url.split("github.com/")[-1].split("/")
            if len(parts) >= 2:
                return parts[0], parts[1]
        
        parts = url.split("/")
        return parts[-2], parts[-1]
    
    async def validate_repo(self, owner: str, repo: str) -> dict:
        """Validate repository exists and is accessible."""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{self.BASE_URL}/repos/{owner}/{repo}",
                    headers=self.headers
                )
                
                if response.status_code == 404:
                    return {"valid": False, "error": "Repository not found"}
                if response.status_code == 403:
                    return {"valid": False, "error": "Repository is private or rate limited"}
                
                response.raise_for_status()
                data = response.json()
                
                return {
                    "valid": True,
                    "name": data.get("name"),
                    "description": data.get("description"),
                    "language": data.get("language"),
                    "size": data.get("size"),  # KB
                    "default_branch": data.get("default_branch", "main"),
                    "stars": data.get("stargazers_count"),
                    "is_fork": data.get("fork", False)
                }
            except httpx.HTTPStatusError as e:
                return {"valid": False, "error": str(e)}
            except Exception as e:
                return {"valid": False, "error": f"Failed to validate: {str(e)}"}
    
    async def get_file_tree(self, owner: str, repo: str, branch: str = "main") -> list[dict]:
        """Fetch the file tree of a repository."""
        async with httpx.AsyncClient() as client:
            for branch_name in [branch, "master", "main"]:
                try:
                    response = await client.get(
                        f"{self.BASE_URL}/repos/{owner}/{repo}/git/trees/{branch_name}?recursive=1",
                        headers=self.headers
                    )
                    response.raise_for_status()
                    data = response.json()
                    return data.get("tree", [])
                except httpx.HTTPStatusError:
                    continue
            raise Exception("Could not fetch repository tree")
    
    async def get_file_content(self, owner: str, repo: str, path: str) -> str:
        """Fetch content of a specific file."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/repos/{owner}/{repo}/contents/{path}",
                headers=self.headers
            )
            response.raise_for_status()
            data = response.json()
            
            if data.get("encoding") == "base64":
                content = base64.b64decode(data["content"]).decode("utf-8")
            else:
                content = data.get("content", "")
            
            return content
    
    async def get_readme(self, owner: str, repo: str) -> Optional[str]:
        """Fetch README content if available."""
        readme_names = ["README.md", "readme.md", "README.rst", "README.txt", "README"]
        
        for readme in readme_names:
            try:
                return await self.get_file_content(owner, repo, readme)
            except:
                continue
        return None
    
    def analyze_structure(self, file_tree: list[dict]) -> dict:
        """Analyze repository structure and categorize files."""
        structure = {
            "total_files": 0,
            "total_dirs": 0,
            "languages": {},
            "categories": {
                "entry_points": [],
                "config": [],
                "core": [],
                "tests": [],
                "other": []
            },
            "directory_tree": {},
            "important_files": [],
            "estimated_complexity": "simple"  # simple, moderate, complex
        }
        
        language_extensions = {
            ".py": "Python",
            ".js": "JavaScript", 
            ".jsx": "JavaScript",
            ".ts": "TypeScript",
            ".tsx": "TypeScript",
            ".java": "Java",
            ".go": "Go",
            ".rs": "Rust",
            ".rb": "Ruby",
            ".php": "PHP",
            ".css": "CSS",
            ".html": "HTML",
            ".json": "JSON",
            ".yaml": "YAML",
            ".yml": "YAML",
            ".md": "Markdown"
        }
        
        for item in file_tree:
            path = item.get("path", "")
            item_type = item.get("type", "")
            
            if item_type == "tree":
                structure["total_dirs"] += 1
            elif item_type == "blob":
                structure["total_files"] += 1
                
                # Track languages
                for ext, lang in language_extensions.items():
                    if path.endswith(ext):
                        structure["languages"][lang] = structure["languages"].get(lang, 0) + 1
                        break
                
                # Categorize file
                filename = path.split("/")[-1]
                path_parts = path.lower().split("/")
                
                categorized = False
                
                # Check entry points
                if filename.lower() in [p.lower() for p in self.IMPORTANT_PATTERNS["entry_points"]]:
                    structure["categories"]["entry_points"].append(path)
                    structure["important_files"].append({"path": path, "type": "entry_point"})
                    categorized = True
                
                # Check config
                elif filename.lower() in [p.lower() for p in self.IMPORTANT_PATTERNS["config"]]:
                    structure["categories"]["config"].append(path)
                    categorized = True
                
                # Check if in core directories
                elif any(core in path_parts for core in self.IMPORTANT_PATTERNS["core"]):
                    structure["categories"]["core"].append(path)
                    # Mark as important if it's a main code file
                    if any(path.endswith(ext) for ext in [".py", ".js", ".ts", ".jsx", ".tsx"]):
                        structure["important_files"].append({"path": path, "type": "core"})
                    categorized = True
                
                # Check tests
                elif any(test in path_parts for test in self.IMPORTANT_PATTERNS["tests"]):
                    structure["categories"]["tests"].append(path)
                    categorized = True
                
                if not categorized:
                    structure["categories"]["other"].append(path)
        
        # Build directory tree
        for item in file_tree:
            path = item.get("path", "")
            parts = path.split("/")
            current = structure["directory_tree"]
            
            for i, part in enumerate(parts):
                if i == len(parts) - 1 and item.get("type") == "blob":
                    if "_files" not in current:
                        current["_files"] = []
                    current["_files"].append(part)
                else:
                    if part not in current:
                        current[part] = {}
                    current = current[part]
        
        # Estimate complexity
        total = structure["total_files"]
        if total <= 10:
            structure["estimated_complexity"] = "simple"
        elif total <= 50:
            structure["estimated_complexity"] = "moderate"
        else:
            structure["estimated_complexity"] = "complex"
        
        # Limit important files to most relevant
        structure["important_files"] = structure["important_files"][:15]
        
        return structure
    
    async def fetch_important_files(
        self, 
        owner: str, 
        repo: str, 
        file_paths: list[str],
        max_files: int = 8
    ) -> dict[str, dict]:
        """Fetch content of important files with metadata."""
        files = {}
        
        for path in file_paths[:max_files]:
            try:
                content = await self.get_file_content(owner, repo, path)
                lines = content.split("\n")
                
                files[path] = {
                    "content": content,
                    "line_count": len(lines),
                    "preview": "\n".join(lines[:30]),  # First 30 lines as preview
                    "size": len(content)
                }
            except Exception as e:
                print(f"Could not fetch {path}: {e}")
                continue
        
        return files
    
    def extract_code_elements(self, content: str, language: str) -> dict:
        """Extract functions, classes, and imports from code."""
        elements = {
            "imports": [],
            "functions": [],
            "classes": [],
            "exports": []
        }
        
        lines = content.split("\n")
        
        if language.lower() in ["python"]:
            for i, line in enumerate(lines):
                stripped = line.strip()
                if stripped.startswith("import ") or stripped.startswith("from "):
                    elements["imports"].append({"line": i + 1, "text": stripped})
                elif stripped.startswith("def "):
                    match = re.match(r"def\s+(\w+)", stripped)
                    if match:
                        elements["functions"].append({
                            "name": match.group(1),
                            "line": i + 1,
                            "text": stripped
                        })
                elif stripped.startswith("class "):
                    match = re.match(r"class\s+(\w+)", stripped)
                    if match:
                        elements["classes"].append({
                            "name": match.group(1),
                            "line": i + 1,
                            "text": stripped
                        })
        
        elif language.lower() in ["javascript", "typescript"]:
            for i, line in enumerate(lines):
                stripped = line.strip()
                if stripped.startswith("import ") or stripped.startswith("const ") and "require(" in stripped:
                    elements["imports"].append({"line": i + 1, "text": stripped})
                elif "function " in stripped or "const " in stripped and "=>" in stripped:
                    match = re.match(r"(?:function|const|let|var)\s+(\w+)", stripped)
                    if match:
                        elements["functions"].append({
                            "name": match.group(1),
                            "line": i + 1,
                            "text": stripped[:80]
                        })
                elif stripped.startswith("class "):
                    match = re.match(r"class\s+(\w+)", stripped)
                    if match:
                        elements["classes"].append({
                            "name": match.group(1),
                            "line": i + 1,
                            "text": stripped
                        })
                elif stripped.startswith("export "):
                    elements["exports"].append({"line": i + 1, "text": stripped[:80]})
        
        return elements
