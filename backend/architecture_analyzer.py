"""Architecture analyzer for extracting repo structure and dependencies."""
import re
from typing import Optional


class ArchitectureAnalyzer:
    """Analyzes repository architecture and extracts components."""
    
    # Framework detection patterns
    FRAMEWORK_PATTERNS = {
        "express": {"files": ["express"], "imports": ["express"], "type": "backend"},
        "fastapi": {"files": ["fastapi"], "imports": ["fastapi"], "type": "backend"},
        "flask": {"files": ["flask"], "imports": ["flask"], "type": "backend"},
        "django": {"files": ["django"], "imports": ["django"], "type": "backend"},
        "react": {"files": ["react"], "imports": ["react", "react-dom"], "type": "frontend"},
        "vue": {"files": ["vue"], "imports": ["vue"], "type": "frontend"},
        "next": {"files": ["next"], "imports": ["next"], "type": "frontend"},
        "nest": {"files": ["@nestjs"], "imports": ["@nestjs"], "type": "backend"},
        "mongoose": {"files": ["mongoose"], "imports": ["mongoose"], "type": "database"},
        "prisma": {"files": ["@prisma"], "imports": ["@prisma"], "type": "database"},
        "sequelize": {"files": ["sequelize"], "imports": ["sequelize"], "type": "database"},
        "sqlalchemy": {"files": ["sqlalchemy"], "imports": ["sqlalchemy"], "type": "database"},
        "redis": {"files": ["redis", "ioredis"], "imports": ["redis", "ioredis"], "type": "cache"},
        "jest": {"files": ["jest"], "imports": ["jest"], "type": "testing"},
        "pytest": {"files": ["pytest"], "imports": ["pytest"], "type": "testing"},
        "tailwind": {"files": ["tailwindcss"], "imports": ["tailwindcss"], "type": "styling"},
        "axios": {"files": ["axios"], "imports": ["axios"], "type": "http"},
        "socket.io": {"files": ["socket.io"], "imports": ["socket.io"], "type": "realtime"},
    }
    
    # Database connection patterns
    DB_PATTERNS = {
        "mongodb": [r"mongodb://", r"mongodb\+srv://", r"mongoose\.connect", r"MongoClient"],
        "postgresql": [r"postgres://", r"postgresql://", r"pg\.connect", r"psycopg2"],
        "mysql": [r"mysql://", r"mysql2?\.createConnection", r"pymysql"],
        "sqlite": [r"sqlite://", r"sqlite3\.connect", r"\.db\b"],
        "redis": [r"redis://", r"createClient\(\)", r"Redis\(\)"],
    }
    
    def analyze_architecture(
        self, 
        files: dict[str, dict],
        package_info: Optional[dict] = None,
        file_tree: list[dict] = None
    ) -> dict:
        """Extract architectural components from repository."""
        
        architecture = {
            "frameworks": [],
            "databases": [],
            "file_groups": [],
            "entry_points": [],
            "api_routes": [],
            "components": [],
            "services": [],
            "utilities": [],
            "configs": [],
            "connections": []  # Links between components
        }
        
        all_imports = set()
        all_content = ""
        
        # Analyze each file
        for path, file_data in files.items():
            content = file_data.get("content", "")
            all_content += content
            
            # Extract imports
            imports = self._extract_imports(content, path)
            all_imports.update(imports)
            
            # Categorize file
            category = self._categorize_file(path, content)
            
            file_info = {
                "path": path,
                "name": path.split("/")[-1],
                "category": category,
                "line_count": file_data.get("line_count", len(content.split("\n"))),
                "imports": list(imports),
                "exports": self._extract_exports(content, path),
                "functions": self._extract_functions(content, path),
                "classes": self._extract_classes(content, path)
            }
            
            # Add to appropriate category
            if category == "entry_point":
                architecture["entry_points"].append(file_info)
            elif category == "route":
                architecture["api_routes"].append(file_info)
            elif category == "component":
                architecture["components"].append(file_info)
            elif category == "service":
                architecture["services"].append(file_info)
            elif category == "utility":
                architecture["utilities"].append(file_info)
            elif category == "config":
                architecture["configs"].append(file_info)
            else:
                architecture["file_groups"].append(file_info)
        
        # Detect frameworks from imports and package.json
        architecture["frameworks"] = self._detect_frameworks(all_imports, package_info)
        
        # Detect database connections
        architecture["databases"] = self._detect_databases(all_content)
        
        # Build connection map
        architecture["connections"] = self._build_connections(files, architecture)
        
        return architecture
    
    def _extract_imports(self, content: str, file_path: str) -> set:
        """Extract import statements from code."""
        imports = set()
        
        # Python imports
        if file_path.endswith(".py"):
            patterns = [
                r"^import\s+([\w.]+)",
                r"^from\s+([\w.]+)\s+import",
            ]
            for pattern in patterns:
                matches = re.findall(pattern, content, re.MULTILINE)
                imports.update(matches)
        
        # JavaScript/TypeScript imports
        elif file_path.endswith((".js", ".jsx", ".ts", ".tsx")):
            patterns = [
                r"import\s+.*?\s+from\s+['\"](.+?)['\"]",
                r"require\(['\"](.+?)['\"]\)",
            ]
            for pattern in patterns:
                matches = re.findall(pattern, content)
                imports.update(matches)
        
        return imports
    
    def _extract_exports(self, content: str, file_path: str) -> list:
        """Extract exported functions/classes."""
        exports = []
        
        if file_path.endswith((".js", ".jsx", ".ts", ".tsx")):
            # Named exports
            matches = re.findall(r"export\s+(?:const|function|class)\s+(\w+)", content)
            exports.extend({"name": m, "type": "named"} for m in matches)
            
            # Default exports
            if "export default" in content:
                match = re.search(r"export\s+default\s+(?:function\s+)?(\w+)?", content)
                if match and match.group(1):
                    exports.append({"name": match.group(1), "type": "default"})
        
        elif file_path.endswith(".py"):
            # __all__ exports
            match = re.search(r"__all__\s*=\s*\[(.*?)\]", content, re.DOTALL)
            if match:
                names = re.findall(r"['\"](\w+)['\"]", match.group(1))
                exports.extend({"name": n, "type": "explicit"} for n in names)
        
        return exports
    
    def _extract_functions(self, content: str, file_path: str) -> list:
        """Extract function definitions with line numbers."""
        functions = []
        lines = content.split("\n")
        
        for i, line in enumerate(lines):
            stripped = line.strip()
            
            if file_path.endswith(".py"):
                match = re.match(r"(?:async\s+)?def\s+(\w+)\s*\(", stripped)
                if match:
                    functions.append({
                        "name": match.group(1),
                        "line": i + 1,
                        "async": "async" in stripped
                    })
            
            elif file_path.endswith((".js", ".jsx", ".ts", ".tsx")):
                # Function declarations
                match = re.match(r"(?:async\s+)?function\s+(\w+)\s*\(", stripped)
                if match:
                    functions.append({
                        "name": match.group(1),
                        "line": i + 1,
                        "async": "async" in stripped
                    })
                # Arrow functions assigned to const/let
                match = re.match(r"(?:export\s+)?(?:const|let)\s+(\w+)\s*=\s*(?:async\s+)?\(", stripped)
                if match:
                    functions.append({
                        "name": match.group(1),
                        "line": i + 1,
                        "async": "async" in stripped
                    })
        
        return functions
    
    def _extract_classes(self, content: str, file_path: str) -> list:
        """Extract class definitions with line numbers."""
        classes = []
        lines = content.split("\n")
        
        for i, line in enumerate(lines):
            stripped = line.strip()
            
            if file_path.endswith(".py"):
                match = re.match(r"class\s+(\w+)", stripped)
                if match:
                    classes.append({"name": match.group(1), "line": i + 1})
            
            elif file_path.endswith((".js", ".jsx", ".ts", ".tsx")):
                match = re.match(r"(?:export\s+)?class\s+(\w+)", stripped)
                if match:
                    classes.append({"name": match.group(1), "line": i + 1})
        
        return classes
    
    def _categorize_file(self, path: str, content: str) -> str:
        """Categorize file by its purpose."""
        name = path.split("/")[-1].lower()
        path_lower = path.lower()
        
        # Entry points
        if name in ["main.py", "app.py", "index.js", "index.ts", "server.js", "server.ts", "main.js", "main.ts"]:
            return "entry_point"
        
        # Routes/API
        if any(x in path_lower for x in ["route", "api/", "endpoint", "controller"]):
            return "route"
        
        # Components (React, Vue, etc.)
        if any(x in path_lower for x in ["component", "pages/", "views/"]) or path.endswith((".jsx", ".tsx")):
            if "import React" in content or "from 'react'" in content:
                return "component"
        
        # Services
        if any(x in path_lower for x in ["service", "provider"]):
            return "service"
        
        # Utilities
        if any(x in path_lower for x in ["util", "helper", "lib/"]):
            return "utility"
        
        # Config
        if any(x in name for x in ["config", ".env", "settings"]) or name.endswith(".json"):
            return "config"
        
        return "file"
    
    def _detect_frameworks(self, imports: set, package_info: Optional[dict]) -> list:
        """Detect frameworks used in the project."""
        frameworks = []
        
        # Check package.json dependencies
        deps = set()
        if package_info:
            deps.update(package_info.get("dependencies", {}).keys())
            deps.update(package_info.get("devDependencies", {}).keys())
        
        # Check imports and dependencies against patterns
        for name, patterns in self.FRAMEWORK_PATTERNS.items():
            found = False
            
            # Check imports
            for imp in imports:
                if any(p in imp for p in patterns["imports"]):
                    found = True
                    break
            
            # Check package.json
            if not found and deps:
                for p in patterns["files"]:
                    if any(p in d for d in deps):
                        found = True
                        break
            
            if found:
                frameworks.append({
                    "name": name,
                    "type": patterns["type"],
                    "icon": self._get_framework_icon(name)
                })
        
        return frameworks
    
    def _detect_databases(self, content: str) -> list:
        """Detect database connections in code."""
        databases = []
        
        for db_name, patterns in self.DB_PATTERNS.items():
            for pattern in patterns:
                if re.search(pattern, content, re.IGNORECASE):
                    databases.append({
                        "name": db_name,
                        "type": "database" if db_name != "redis" else "cache",
                        "icon": self._get_db_icon(db_name)
                    })
                    break
        
        return databases
    
    def _build_connections(self, files: dict, architecture: dict) -> list:
        """Build connection map between components."""
        connections = []
        
        # Map file names to their imports
        file_imports = {}
        for path, file_data in files.items():
            content = file_data.get("content", "")
            imports = self._extract_imports(content, path)
            file_imports[path] = imports
        
        # Find connections between files
        for source_path, imports in file_imports.items():
            source_name = source_path.split("/")[-1].replace(".js", "").replace(".ts", "").replace(".py", "")
            
            for target_path in files.keys():
                target_name = target_path.split("/")[-1].replace(".js", "").replace(".ts", "").replace(".py", "")
                
                # Check if source imports target
                for imp in imports:
                    if target_name.lower() in imp.lower() or f"./{target_name}" in imp:
                        connections.append({
                            "from": source_path,
                            "to": target_path,
                            "type": "import"
                        })
                        break
        
        return connections
    
    def _get_framework_icon(self, name: str) -> str:
        """Get emoji icon for framework."""
        icons = {
            "express": "🚂",
            "fastapi": "⚡",
            "flask": "🍶",
            "django": "🎸",
            "react": "⚛️",
            "vue": "💚",
            "next": "▲",
            "nest": "🐱",
            "mongoose": "🍃",
            "prisma": "💎",
            "redis": "🔴",
            "jest": "🃏",
            "pytest": "🧪",
            "tailwind": "🎨",
            "axios": "📡",
            "socket.io": "🔌",
        }
        return icons.get(name, "📦")
    
    def _get_db_icon(self, name: str) -> str:
        """Get emoji icon for database."""
        icons = {
            "mongodb": "🍃",
            "postgresql": "🐘",
            "mysql": "🐬",
            "sqlite": "📁",
            "redis": "🔴",
        }
        return icons.get(name, "💾")

