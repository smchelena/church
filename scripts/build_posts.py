import os
import json
import re
from pathlib import Path

POSTS_DIR = Path("posts")
IMAGES_DIR = Path("images")
OUTPUT_FILE = Path("content/posts.json")

def parse_post(file_path):
    slug = file_path.stem
    content = file_path.read_text(encoding="utf-8")
    
    title_match = re.search(r'<!--\s*title:\s*(.*?)\s*-->', content) or re.search(r'<h[12]>(.*?)</h[12]>', content)
    date_match = re.search(r'<!--\s*date:\s*(.*?)\s*-->', content)
    category_match = re.search(r'<!--\s*category:\s*(.*?)\s*-->', content)
    
    clean_text = re.sub(r'<[^>]+>', ' ', content).strip()
    excerpt = ' '.join(clean_text.split()[:30]) + '...' if clean_text else ""

    image_path = None
    for ext in ['.png', '.jpg', '.jpeg']:
        if (IMAGES_DIR / f"{slug}{ext}").exists():
            image_path = f"images/{slug}{ext}"
            break

    return {
        "slug": slug,
        "title": title_match.group(1).strip() if title_match else slug.replace('-', ' ').title(),
        "date": date_match.group(1).strip() if date_match else "2026-01-01",
        "category": category_match.group(1).strip() if category_match else "News",
        "excerpt": excerpt,
        "image": image_path or "assets/default-post.svg"
    }

def build_index():
    posts = []
    if POSTS_DIR.exists():
        for file in POSTS_DIR.glob("*.html"):
            posts.append(parse_post(file))
    
    posts.sort(key=lambda x: x["date"], reverse=True)
    
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(posts, f, indent=2)

if __name__ == "__main__":
    build_index()
