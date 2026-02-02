import os
import re
import hashlib
from collections import defaultdict

# ============================================================
# CONFIGURATION
# ============================================================

TARGET_DIRS = [".", "static", "templates", "ops-service/app"]  # root

FILE_EXTENSIONS = [".py", ".js", ".html", ".css"]

# ============================================================
# UTILITY FUNCTIONS
# ============================================================


def read_file(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except Exception:
        return ""


def hash_block(text):
    return hashlib.md5(text.encode("utf-8")).hexdigest()


def get_all_files():
    files = []
    ignore_dirs = {".venv", "venv", "env", "__pycache__", "node_modules", ".git"}
    for base in TARGET_DIRS:
        for root, dirs, filenames in os.walk(base):
            # Remove ignored directories from traversal
            dirs[:] = [d for d in dirs if d not in ignore_dirs]
            for f in filenames:
                if any(f.endswith(ext) for ext in FILE_EXTENSIONS):
                    files.append(os.path.join(root, f))
    return files


# ============================================================
# MAIN AUDIT LOGIC
# ============================================================


def find_duplicate_blocks(block_size=10):
    files = get_all_files()
    block_map = defaultdict(list)
    for file_path in files:
        content = read_file(file_path)
        lines = content.splitlines()
        for i in range(len(lines) - block_size + 1):
            block = "\n".join(lines[i : i + block_size])
            block_hash = hash_block(block)
            block_map[block_hash].append((file_path, i + 1))
    # Filter to only duplicates
    duplicates = {h: locs for h, locs in block_map.items() if len(locs) > 1}
    return duplicates


def main():
    print("=== Project Duplicate Code Audit ===")
    duplicates = find_duplicate_blocks()
    if not duplicates:
        print("No duplicate code blocks found.")
        return
    print(f"Found {len(duplicates)} duplicate code blocks:")
    for block_hash, locations in duplicates.items():
        print(f"\nHash: {block_hash}")
        for file_path, line_num in locations:
            print(f"  {file_path} (starting at line {line_num})")


if __name__ == "__main__":
    main()
