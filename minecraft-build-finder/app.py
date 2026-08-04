import os

from dotenv import load_dotenv
from flask import Flask, request, render_template_string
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
        title = video["snippet"]["title"]
        builds.append(
            {
                "title": title,
                "creator": video["snippet"]["channelTitle"],
                "category": detect_category(title),
                "link": f"https://youtube.com/watch?v={video['id']['videoId']}",
            }
        )
    return builds


PAGE = """
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Minecraft Build Finder</title>
  <style>
    body {
      background: #202020;
      color: white;
      font-family: Arial, sans-serif;
      padding: 40px;
    }
    input {
      width: 300px;
      max-width: 100%;
      padding: 10px;
    }
    button {
      padding: 10px;
    }
    .card {
      background: #333;
      padding: 15px;
      margin: 15px 0;
      border-radius: 10px;
    }
    a {
      color: #55ff55;
    }
    .error {
      color: #ff7777;
      margin-top: 1rem;
    }
  </style>
</head>
<body>
  <h1>Minecraft Build Finder</h1>

  <form method="POST">
    <input
      name="search"
      value="{{ search }}"
      placeholder="Example: DrDonut SMP kelp farm"
      required
    >
    <button type="submit">Search</button>
  </form>

  {% if error %}
  <p class="error">{{ error }}</p>
  {% endif %}

  {% for build in builds %}
  <div class="card">
    <h2>{{ build.title }}</h2>
    <p>Category: {{ build.category }}</p>
    <p>Creator: {{ build.creator }}</p>
    <a href="{{ build.link }}" target="_blank" rel="noopener noreferrer">Watch Build</a>
  </div>
  {% endfor %}
</body>
</html>
"""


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

    return render_template_string(PAGE, builds=builds, search=search, error=error)


if __name__ == "__main__":
    print("Minecraft Build Website Started!")
    print("Open: http://127.0.0.1:5000")
    app.run(debug=os.environ.get("FLASK_DEBUG", "1") == "1")
