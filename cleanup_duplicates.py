import os
import shutil

# Paths to keep
KEEP = [
    os.path.normpath("ops-service/app/api/shipments.py"),
    os.path.normpath("ops-service/app/api/timeline.py"),
]

# Folders to search for duplicates
SEARCH_DIRS = [
    os.path.normpath("ops-service/app/api/routes"),
    os.path.normpath("ops-service/app/api/controllers"),
    os.path.normpath("ops-service/app/api/backup"),
    os.path.normpath("ops-service/app/routes"),
    os.path.normpath("ops-service/app/controllers"),
    os.path.normpath("ops-service/app/backup"),
]

# Cache folders to remove
CACHE_DIRS = [
    os.path.normpath("__pycache__"),
    os.path.normpath("ops-service/app/api/__pycache__"),
    os.path.normpath("ops-service/app/routes/__pycache__"),
    os.path.normpath("ops-service/app/controllers/__pycache__"),
]


# Helper to delete a file safely
def safe_delete(path):
    if os.path.exists(path):
        print(f"Deleting: {path}")
        os.remove(path)


# Helper to delete a folder safely
def safe_rmdir(path):
    if os.path.exists(path) and os.path.isdir(path):
        print(f"Deleting folder: {path}")
        shutil.rmtree(path)


# Step 1: Delete duplicate shipments.py and timeline.py
for search_dir in SEARCH_DIRS:
    if os.path.exists(search_dir):
        for fname in ["shipments.py", "timeline.py"]:
            fpath = os.path.join(search_dir, fname)
            if os.path.exists(fpath) and os.path.normpath(fpath) not in KEEP:
                safe_delete(fpath)

# Step 2: Remove all __pycache__ folders
for cache_dir in CACHE_DIRS:
    safe_rmdir(cache_dir)

print("Duplicate cleanup complete. Only the correct files remain.")
