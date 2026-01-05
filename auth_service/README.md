# Flask Auth Service (No Token, No Cookie, Fully Open)

## Quick Start

```bash
pip install -r requirements.txt
python app.py
```

## API Endpoints

- POST /register  (username, password, email)
- POST /login     (username, password)
- GET  /me        (get current user info)
- POST /logout    (clear login state)

## Features
- No token, no cookie, no CORS restriction
- All responses are JSON
- Print logs for every request
- In-memory fake DB, easy to debug 