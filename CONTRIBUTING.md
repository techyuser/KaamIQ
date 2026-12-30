# Contributing to KaamIQ

Contributions, bug reports, and pull requests are welcome!

## Local Setup

### Backend
```bash
git clone https://github.com/techyuser/KaamIQ.git
cd KaamIQ
cp backend/.env.example backend/.env
python3 backend/main.py
```

### Web App
```bash
cd web
npm install
npm run dev
```

## Checks Before Opening a PR

```bash
# Web checks
cd web
npm run lint
npx tsc --noEmit
npm run build

# Backend check
python3 -m py_compile backend/main.py
```

## Guidelines

- Never commit real API keys or `.env` files.
- Keep multilingual safety content accurate and clearly formatted (English, Hindi, Hinglish).
- Keep PRs focused on one logical change with a clear summary.
