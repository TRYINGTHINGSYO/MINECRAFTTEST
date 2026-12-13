# Minecraft Build Finder

A small Flask web app that searches YouTube for Minecraft builds and groups results by simple title-based categories (farms, bases, redstone, and more).

## Setup

1. Clone this repo and create a virtual environment:

```bash
python -m venv .venv
```

2. Activate it:

- Windows (PowerShell): `.venv\Scripts\Activate.ps1`
- macOS / Linux: `source .venv/bin/activate`

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Copy the example env file and add your YouTube Data API key:

```bash
cp .env.example .env
```

In Windows Command Prompt use `copy .env.example .env`. Edit `.env` and set `YOUTUBE_API_KEY`.

5. Run the app locally:

```bash
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000).

## Deploy on Railway

1. Connect this GitHub repo (`MINECRAFTTEST`) to a Railway service.
2. Set the root directory to `/` (repo root — do not point at a nested folder or zip).
3. Add variable `YOUTUBE_API_KEY` with your YouTube Data API key.
4. Railway will install from `requirements.txt` and start with:

```bash
gunicorn app:app --bind 0.0.0.0:$PORT
```

## YouTube API key

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create (or select) a project.
3. Enable **YouTube Data API v3**.
4. Create an API key under **Credentials**.
5. Put that key in `.env` as `YOUTUBE_API_KEY`.

Never commit real API keys. `.env` is gitignored.

## Usage

Search for a creator, SMP, or build type (for example `DrDonut SMP kelp farm`). Results show title, detected category, creator, and a watch link.

## Contributing

For category changes, include sample titles, the expected labels and one ambiguous example. Check `detect_category` in [app.py](app.py) and confirm the results page still links to the right video. Never share your API key.

## License

MIT
