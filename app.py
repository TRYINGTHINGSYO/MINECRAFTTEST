import os

from dotenv import load_dotenv
from flask import Flask, request, render_template
from googleapiclient.discovery import build

load_dotenv()

API_KEY = os.environ.get("YOUTUBE_API_KEY", "").strip()

app = Flask(__name__)

CATEGORIES = {
    "kelp": "Kelp Farm",
    "seaweed": "Kelp Farm",
    "iron": "Iron Farm",
    "gold": "Gold Farm",
    "creeper": "Creeper Farm",
    "mob": "Mob Farm",
    "sugar cane": "Sugar Cane Farm",
    "sugarcane": "Sugar Cane Farm",
    "bamboo": "Bamboo Farm",
    "wheat": "Wheat Farm",
    "villager": "Villager Farm",
    "raid": "Raid Farm",
    "guardian": "Guardian Farm",
    "xp": "XP Farm",
    "mega base": "Mega Base",
    "starter base": "Starter Base",
    "base": "Minecraft Base",
    "redstone": "Redstone Build",
    "castle": "Castle",
    "house": "House",
}


def detect_category(title: str) -> str:
    title = title.lower()
    for word, category in CATEGORIES.items():
        if word in title:
            return category
    return "Unknown"


def search_youtube(query: str) -> list[dict]:
    if not API_KEY:
        raise RuntimeError(
            "Missing YOUTUBE_API_KEY. Set it in your environment or a local .env file."
        )

    youtube = build("youtube", "v3", developerKey=API_KEY)
    search_response = (
        youtube.search()
        .list(
            part="snippet",
            q=f"{query} Minecraft",
            maxResults=10,
            type="video",
        )
        .execute()
    )

    builds = []
    for video in search_response["items"]:
        snippet = video["snippet"]
        title = snippet["title"]
        thumbs = snippet.get("thumbnails", {})
        thumbnail = (
            thumbs.get("medium", {}).get("url")
            or thumbs.get("high", {}).get("url")
            or thumbs.get("default", {}).get("url")
            or ""
        )
        builds.append(
            {
                "title": title,
                "creator": snippet["channelTitle"],
                "category": detect_category(title),
                "link": f"https://youtube.com/watch?v={video['id']['videoId']}",
                "thumbnail": thumbnail,
            }
        )
    return builds


@app.route("/", methods=["GET", "POST"])
def home():
    builds = []
    error = None
    search = ""

    if request.method == "POST":
        search = request.form.get("search", "").strip()
        if search:
            try:
                builds = search_youtube(search)
            except Exception as exc:
                error = str(exc)

    return render_template("index.html", builds=builds, search=search, error=error)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    print("Minecraft Build Website Started!")
    print(f"Open: http://127.0.0.1:{port}")
    app.run(host="0.0.0.0", port=port, debug=debug)
