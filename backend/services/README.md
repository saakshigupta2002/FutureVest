# FutureVest Microservices – Docker Setup

This project runs 4 Python microservices and a PostgreSQL database using Docker Compose.

---

## 🐳 Quickstart

1. **Clone the repo**  
2. **Create a `.env` file in the `services/` folder:**

```
SECRET_KEY=your-very-secret-key
ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
```

3. **Launch everything:**

```bash
cd services
docker-compose up --build
```

4. Services will be available at:

| Service     | URL                        |
|-------------|----------------------------|
| auth        | http://localhost:5001      |
| stocks      | http://localhost:5002      |
| tooltips    | http://localhost:5003      |
| watchlist   | http://localhost:5004      |
| database    | postgres://fvuser:fvpassword@localhost:5432/futurevest |

---

## 📦 Stopping the Services

```bash
docker-compose down
```

---

## 🛠 Optional: Rebuild

If you make changes to Dockerfiles or dependencies:

```bash
docker-compose up --build
```

---

## 🔧 Database

Postgres is preconfigured with:

- User: `fvuser`
- Password: `fvpassword`
- DB: `futurevest`

You can connect using any local SQL tool or through your backend services.
