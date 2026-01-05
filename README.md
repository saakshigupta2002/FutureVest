# FutureVest

FutureVest is a web-based platform that helps investors value stocks and discover growth opportunities across thousands of U.S. equities.

## Project Structure

```
2025_P3_FutureVest/
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── init_db.py
│   ├── models.py
│   ├── requirements.txt
│   ├── routes/
│   ├── utils/
│   └── services/
│       ├── docker-compose.yml
│       ├── auth/
│       │   ├── Dockerfile
│       │   ├── app.py
│       │   ├── requirements.txt
│       │   └── routes/
│       ├── stocks/
│       │   ├── Dockerfile
│       │   ├── app.py
│       │   ├── requirements.txt
│       │   └── routes/
│       ├── tooltips/
│       │   ├── Dockerfile
│       │   ├── app.py
│       │   ├── requirements.txt
│       │   └── routes/
│       └── watchlist/
│           ├── Dockerfile
│           ├── app.py
│           ├── requirements.txt
│           └── routes/
│
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── DEPLOY.md
│   ├── package.json
│   ├── tsconfig.json
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── config.ts
│       └── App.tsx
│
├── tests/
│   ├── k6_load_test.js
│   ├── test_*.py
│   └── ...
│
├── .gitignore
├── Project_README.md
├── README.md
└── safety.md
```

## Technologies Used

- **Backend:** Python, Flask, SQLAlchemy, PostgreSQL (AWS RDS)
- **Frontend:** React, TypeScript, Styled Components, Chart.js, Framer Motion
- **Infrastructure:** Docker, AWS ECS Fargate, AWS ECR, Nginx
- **Database:** PostgreSQL (AWS RDS)

## Prerequisites

- **Local Development:** Docker and Docker Compose
- **Production Deployment:** AWS CLI, Docker
- **Frontend Development:** Node.js (v16+) and npm

---

## API Configuration

⚠️ **Important:** Configure API endpoints before starting development.

The frontend API configuration is managed in `frontend/src/config.ts`:

```typescript
export const API_HOSTS = {
  auth: 'https://g15.csse6400.xyz',
  stocks: 'https://g15.csse6400.xyz',
  tooltips: 'https://g15.csse6400.xyz',
  watchlist: 'https://g15.csse6400.xyz',
};
```

**For Local Development:**
When running backend services locally with Docker, you need to modify `config.ts` to point to local services:

```typescript
export const API_HOSTS = {
  auth: 'http://localhost:5001',
  stocks: 'http://localhost:5002',
  tooltips: 'http://localhost:5003',
  watchlist: 'http://localhost:5004',
};
```

**For Production Environment:**
Use the production URLs as currently configured in the file.

**Recommended: Environment-based Configuration:**
For better development workflow, consider modifying `config.ts` to use environment variables:

```typescript
const isDevelopment = process.env.NODE_ENV === 'development';

export const API_HOSTS = {
  auth: isDevelopment ? 'http://localhost:5001' : 'https://g15.csse6400.xyz',
  stocks: isDevelopment ? 'http://localhost:5002' : 'https://g15.csse6400.xyz',
  tooltips: isDevelopment ? 'http://localhost:5003' : 'https://g15.csse6400.xyz',
  watchlist: isDevelopment ? 'http://localhost:5004' : 'https://g15.csse6400.xyz',
};
```

This way, the configuration automatically switches based on the environment without manual code changes.

---

## Getting Started

### Backend Setup

**Local Development (using Docker):**

```bash
cd backend/services
docker-compose build --no-cache
docker-compose up -d
```

**Note**: The project uses AWS RDS database, no need to start local database container. Services in docker-compose.yml include:
- auth: localhost:5001
- stocks: localhost:5002  
- tooltips: localhost:5003
- watchlist: localhost:5004

To reset the environment:

```bash
docker-compose down -v
```

**Production Deployment:**

The project uses AWS ECS Fargate for production deployment. Backend services are deployed to:
- Production API Base URL: `https://g15.csse6400.xyz`
- Database: AWS RDS PostgreSQL

### Frontend Setup

**Local Development:**

```bash
cd frontend
npm install
npm start
```

Frontend will start on localhost:3000.

**Production Deployment:**

Frontend is deployed using Docker + Nginx + AWS ECS. For detailed deployment steps, please refer to `frontend/DEPLOY.md`

> Note: If packages are missing, install them via `npm install <package-name>`.

---

## Tech Stack Overview

- **Frontend:** React + TypeScript (localhost:3000 during development)
- **Backend:** Microservices architecture
  - Auth service: port 5001
  - Stocks service: port 5002
  - Tooltips service: port 5003
  - Watchlist service: port 5004

**Production Environment:**
Frontend Nginx proxy rules (configured in `frontend/nginx.conf`):
- `/api/auth/*` → backend auth service
- `/api/stocks/*` → backend stocks service  
- `/api/tooltips/*` → backend tooltips service
- `/api/watchlist/*` → backend watchlist service

### CORS Handling

- **Development:** Frontend requests go directly to backend services on different ports
- **Production:** CORS handled by Nginx reverse proxy

### Security & Infrastructure

**Authentication & Authorization:**
- JWT-based authentication system
- Token automatically included in authenticated requests
- Backend extracts user_id from verified tokens

**Data Security:**
- User passwords encrypted using bcrypt hashing
- AWS RDS PostgreSQL with encryption at rest
- Secure database connections with SSL/TLS

**Infrastructure Security:**
- AWS Security Groups restrict network access to specific ports and sources
- Production services isolated in private subnets
- WAF (Web Application Firewall) protects against common web attacks
- Bot traffic filtering and rate limiting implemented
- DDoS protection through AWS infrastructure

**Request Handling:**
- Uses `fetch` API with centralized configuration
- Automatic error handling and retry mechanisms

---

## Frontend Pages Overview

### Landing & Authentication
- **Home Page** (`Home.tsx`): Marketing landing page with trending stocks and call-to-action
- **Login/Register** (`Login.tsx`, `Register.tsx`): User authentication with JWT
- **Onboarding** (`Onboarding.tsx`): New user welcome flow and feature introduction

### Core Investment Tools
- **Dashboard** (`Dashboard.tsx`): Main hub with market movers, watchlist preview, and score leaders
- **Stock Search** (`StockSearch.tsx`): Search and filter stocks with advanced criteria
- **Stock Scanner** (`StockScanner.tsx`): Systematic stock screening with predefined templates
- **Stock Detail** (`StockDetail.tsx`): Comprehensive stock analysis with charts and metrics
- **Watchlists** (`Watchlist.tsx`): Personal stock portfolio tracking and management

### Analysis & Education
- **Alerts** (`Alerts.tsx`): Price, earnings, and score-based notification system
- **Valuation Models** (`ValuationModels.tsx`): Educational content on P/E, DCF, P/B ratios
- **Technical Analysis** (`TechnicalAnalysis.tsx`): Chart patterns and technical indicators
- **Peer Comparison** (`PeerComparison.tsx`): Side-by-side company analysis
- **Learning Center** (`LearningCenter.tsx`): Investment education and tutorials

### Information & Content
- **News** (`News.tsx`): Market news and financial updates
- **Education** (`Education.tsx`): Investment learning resources
- **Contact** (`Contact.tsx`): Customer support and contact information
- **About** (`About.tsx`): Company information and mission

### Settings & Account
- **Profile Settings** (`ProfileSettings.tsx`): User account management
- **Account Settings** (`AccountSettings.tsx`): Personal preferences
- **Notifications** (`Notifications.tsx`): Alert and notification preferences

### Business Pages
- **Features** (`Features.tsx`): Product capabilities overview
- **Pricing** (`Pricing.tsx`): Subscription plans and pricing

---

## Backend Services Overview

### Auth Service (`backend/services/auth/`)
- **User Registration**: Account creation with encrypted passwords (bcrypt)
- **User Login**: JWT token generation and authentication
- **User Profile**: Account information retrieval

### Stocks Service (`backend/services/stocks/`)
- **Stock Search** (`/search`): Real-time stock search via Yahoo Finance API
- **Stock Details** (`/stock/<symbol>`): Comprehensive stock data with FutureVest scoring
- **Stock Charts** (`/stock/<symbol>/chart`): Historical price data with multiple timeframes
- **Stock Scanning** (`/scan`): S&P 500 screening with advanced filters and caching
- **Scoring Algorithm**: Enhanced FutureVest scoring with multiple valuation metrics

### Watchlist Service (`backend/services/watchlist/`)
- **Group Management**: Create, rename, delete watchlist groups
- **Stock Management**: Add/remove stocks from watchlists
- **User Isolation**: Secure user-specific watchlist data

### Tooltips Service (`backend/services/tooltips/`)
- **Help Content**: Contextual help and explanations
- **Educational Tooltips**: Financial terms and metric explanations

---

## Deployment Instructions

### Development Environment

1. **Backend Services**:
   ```bash
   cd backend/services
   docker-compose up -d
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```

### Production Environment

The project uses AWS services for production deployment:

- **Backend**: AWS ECS Fargate + AWS RDS PostgreSQL
- **Frontend**: AWS ECS Fargate + Nginx
- **Load Balancer**: Application Load Balancer
- **Domain**: g15.csse6400.xyz

### AWS ECR Deployment Process

**Prerequisites:**
- AWS CLI configured with appropriate permissions
- Docker installed
- ECR repositories created for each service

> **⚠️ Important Note:** The commands below use example names like `futurevest-frontend`, `futurevest-auth`, etc. You MUST replace these with your actual ECR repository names. Also replace `<account-id>` with your AWS account ID. Check your ECR console for the exact repository names and URIs before running these commands.

**Step 1: Build and Push Frontend to ECR**

```bash
# Navigate to frontend directory
cd frontend

# Get ECR login token (replace region and account-id)
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build Docker image
docker build -t futurevest-frontend .

# Tag image for ECR
docker tag futurevest-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/futurevest-frontend:latest

# Push to ECR
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/futurevest-frontend:latest
```

**Step 2: Build and Push Backend Services to ECR**

For each service (auth, stocks, tooltips, watchlist):

```bash
# Navigate to service directory (example: auth service)
cd backend/services/auth

# Build Docker image
docker build -t futurevest-auth .

# Tag image for ECR
docker tag futurevest-auth:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/futurevest-auth:latest

# Push to ECR
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/futurevest-auth:latest
```

Repeat for other services:
- `backend/services/stocks` → `futurevest-stocks`
- `backend/services/tooltips` → `futurevest-tooltips`
- `backend/services/watchlist` → `futurevest-watchlist`

**Step 3: Manual AWS Console Configuration**

After ECR images are uploaded, configure through AWS Console:

1. **ECS (Elastic Container Service)**
   - Create task definitions using ECR image URIs
   - Set up services for each container
   - Configure resource limits and environment variables

2. **Target Groups**
   - Create target groups for each service
   - Configure health checks

3. **Load Balancer (ALB)**
   - Create Application Load Balancer
   - Set up listener rules to route traffic to target groups
   - Configure SSL certificates

4. **WAF (Web Application Firewall)**
   - Associate WAF with the load balancer
   - Configure security rules

5. **Route 53**
   - Set up DNS records to point to load balancer
   - Configure domain routing

6. **HTTPS/SSL**
   - Request SSL certificates via ACM (AWS Certificate Manager)
   - Associate certificates with load balancer

**Environment Variables for ECS Tasks:**

Ensure these environment variables are set in ECS task definitions:

```bash
# For backend services
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://username:password@host:port/database

# For frontend (if needed)
REACT_APP_API_BASE_URL=https://your-domain.com
```

**Quick Deploy Script Example:**

```bash
#!/bin/bash
# deploy.sh - Quick deployment script

ACCOUNT_ID="your-account-id"
REGION="us-east-1"
ECR_REGISTRY="${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"

# Login to ECR
aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $ECR_REGISTRY

# Deploy frontend
cd frontend
docker build -t futurevest-frontend .
docker tag futurevest-frontend:latest $ECR_REGISTRY/futurevest-frontend:latest
docker push $ECR_REGISTRY/futurevest-frontend:latest

# Deploy backend services
cd ../backend/services
for service in auth stocks tooltips watchlist; do
    cd $service
    docker build -t futurevest-$service .
    docker tag futurevest-$service:latest $ECR_REGISTRY/futurevest-$service:latest
    docker push $ECR_REGISTRY/futurevest-$service:latest
    cd ..
done

echo "All images pushed to ECR successfully!"
echo "Now configure ECS, Target Groups, Load Balancer, WAF, and Route 53 through AWS Console."
```

## Environment Variables

Ensure the following environment variables are set:

```bash
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://username:password@host:port/database
```

## Troubleshooting

1. **Container fails to start**: Check if Docker service is running
2. **Database connection fails**: Verify DATABASE_URL configuration
3. **Frontend API requests fail**: Check API_HOSTS configuration in config.ts
4. **JWT authentication fails**: Clear old tokens in localStorage

---

## Testing and Quality Assurance

FutureVest includes a comprehensive automated test suite to ensure system reliability, security, and performance across all services.

### Test Suite Structure

- All test scripts are located in the `/tests/` directory at the root of the repository.
- Tests cover:
  - Unit tests (core algorithms, scoring, utility functions)
  - API and integration tests (service endpoints, cross-service workflows)
  - Database and persistence tests
  - Non-functional tests (security, performance, usability)
  - Load and stress tests (using K6)

### How to Run the Tests

#### 1. Install Testing Dependencies

- Make sure you have Python 3.10+ and `pytest` installed (if you get errors of missing modules be sure to install them) such as Flask-WTF and flask_talisman:
```bash
pip install pytest
pip install Flask-WTF
pip install flask_talisman
```

- For load testing, [install K6](https://k6.io/docs/getting-started/installation/).

#### 2. Run All Automated Tests

From the project root or `/backend` directory:
```bash
pytest
```

#### 3. Run a Specific Test File
```bash
pytest tests/test_auth.py
```

#### 4. Run Load/Performance Tests

> **⚠️ Important:** Before running k6 load tests, make sure to configure `frontend/src/config.ts` to point to local services:
> 
> ```typescript
> export const API_HOSTS = {
>   auth: 'http://localhost:5001',
>   stocks: 'http://localhost:5002',
>   tooltips: 'http://localhost:5003',
>   watchlist: 'http://localhost:5004',
> };
> ```
> 
> Also ensure all backend services are running locally via Docker:
> ```bash
> cd backend/services
> docker-compose up -d
> ```

From the project root:
```bash
k6 run tests/k6_load_test.js
```

#### 5. Test Environment Details

- Tests use in-memory SQLite databases for isolation and reproducibility.
- Production system uses local SQLite caching to reduce external API calls (e.g., Yahoo Finance).
- Test logs and results are output to the console.

---

## Usage

- Visit [http://localhost:3000](http://localhost:3000) to use the app.
- Register a new account and follow the onboarding steps.
- Explore stock details, technical analysis, and more.

## License

MIT License

---
***AI Assistance Disclosure***:
Some aspects of this project were developed with the assistance of AI tools (e.g., ChatGPT) to help clarify concepts, troubleshoot issues, and streamline minor or repetitive tasks. However, all core logic and design decisions were made and implemented by the project contributors. AI was used as a support tool, not a substitute for original work.

