# 🥗 NutriTrack AI

AI-powered food and nutrition tracker. Log meals in plain text (English, Malayalam or Manglish),
get calorie and macro estimates, set goals with a BMR calculator, and get AI coaching.

## Features

- Food log CRUD with daily and weekly summaries
- Goal calculator (Mifflin-St Jeor) for lose / maintain / gain
- JWT authentication, per-user data
- AI estimate, whole-day text parsing, AI coach, weekly report
- Favorites, copy yesterday, 7-day chart

## Tech stack

Python, FastAPI, MongoDB (Motor), Claude API, Next.js, Recharts

## Run locally

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # then fill in your values
uvicorn app.main:app --reload
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

App: http://localhost:3000

### Tests

```bash
cd backend
pytest -v
```

## Note

Nutrition values are AI estimates, not medical advice.
