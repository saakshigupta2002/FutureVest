# Project README & Technical Usage Guide

## 1. Getting Started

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

## 2. Tech Stack Overview

- **Frontend:** React + TypeScript (localhost:3000 during development)
- **Backend:** Microservices architecture
  - Auth service: port 5001
  - Stocks service: port 5002
  - Tooltips service: port 5003
  - Watchlist service: port 5004

### API Configuration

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

**Alternative: Using package.json proxy (Development Only):**
- The `package.json` contains `"proxy": "http://localhost:5002"` for basic proxying
- This only works for development and proxies all `/api/*` requests to localhost:5002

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

**Production Environment:**
Frontend Nginx proxy rules (configured in `frontend/nginx.conf`):
- `/api/auth/*` → backend auth service
- `/api/stocks/*` → backend stocks service  
- `/api/tooltips/*` → backend tooltips service
- `/api/watchlist/*` → backend watchlist service

### CORS Handling

- **Dev:** Proxy middleware forwards requests, bypassing browser CORS limitations
- **Prod:** CORS handled by Nginx reverse proxy

### Auth & Security

- JWT tokens stored in localStorage after login
- Token automatically added to all authenticated requests
- Backend uses token to extract `user_id`

### Global Request Strategy

- Uses `fetch` API with API_HOSTS configuration in config.ts
- Automatic JWT handling and error handling

---

## 3. Frontend Pages Overview

### Dashboard Page (`Dashboard.tsx`)

- **Layout**
  - **Welcome Section**: Top welcome area with greeting, introduction, and action buttons (navigate to Scanner, Watchlists, Alerts)
  - **Dashboard Grid**: Three-column layout showing:
    - **Market Movers**: Gainers/Losers stock rankings
    - **Your Watchlist**: Top 3 stocks from user's watchlists
    - **Score Leaders**: Top scoring stocks
  - **Wide Section**: Bottom two-column layout for:
    - **Market Overview Chart**: Index charts like S&P 500, NASDAQ
    - **Upcoming Events**: Financial events calendar (e.g., earnings reports)

- **Data Fetching & Interaction**
  - `useEffect`: Triggers multiple requests on load:
    - Stock data
    - Watchlist group and items
    - Index data
    - Event data (mock)
  - Authenticated requests automatically handle 401 errors
  - `setState`: Updates UI after data fetch or shows errors

- **User Interactions**
  - Tabs to switch Gainers/Losers
  - Button navigation to other pages
  - Clickable stocks to view details
  - Alert modals for price tracking

- **Security**
  - All requests include JWT
  - Automatic redirect to login if not authenticated

- **UX & Design**
  - Responsive UI via `styled-components`
  - Smooth animations with `framer-motion`
  - Friendly loading/empty/error states

---

### Stock Search Page (`StockSearch.tsx`)

- **Layout**
  - Top: search bar
  - Left: filters (sector, PE, market cap, score)
  - Right: results (paginated, sortable, grid/list view)
  - Toolbar: CSV export, add to watchlist

- **Core Features**
  - Default sector: Technology
  - `searchStocks()` on keyword input
  - `scanStocks()` for filter changes
  - Add to watchlist auto-creates group if none exists
  - Export results to CSV or save entire result as a new watchlist

- **State & Security**
  - `useState` & `useEffect` manage page state
  - All operations use JWT to secure user actions

---

### Stock Scanner Page (`StockScanner.tsx`)

- **Layout**
  - Top: title, intro, search bar
  - Middle: parameter config
  - Left: filters grouped by category (PE, Dividends, Growth, etc.)
  - Right: results preview (stock cards)
  - Templates: predefined screens (e.g., Value, High Dividend)

- **Core Features**
  - Dynamic parameter add/remove
  - Click templates to auto-fill filters
  - `scanStocks()` runs filtered search

- **State & Security**
  - `useState`, `useCallback` optimize interactions
  - JWT auth for all backend data requests

---

### My Watchlists Page (`Watchlist.tsx`)

- **Layout**
  - Tabs: each represents a user's watchlist group
  - Main Panel:
    - No group → create prompt
    - Group selected → display stocks as cards
  - Add Stock: input symbol with auto-complete

- **Core Features**
  - Group operations: create, rename, delete
  - Stock operations: add/remove via symbol
  - Auto-fetch stock info (e.g., name, price)

- **Security**
  - All API calls include JWT
  - User data isolation enforced at backend level

---

### Stock Detail Page (`StockDetail.tsx`)

- **Layout**
  - Header: name, logo, sector, price, watchlist/add alert buttons
  - Left: EnhancedChart, metrics, overview, news
  - Right: price alerts, extra metrics

- **Core Features**
  - Fetch stock info on load using symbol in URL
  - Interactive chart: switch type & time range
  - Add to watchlist & set price alert modal

- **Security & UX**
  - JWT required for protected actions
  - Responsive design with styled-components
  - Clean error and no-data handling

---

## 4. Deployment Instructions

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

## 5. Environment Variables

Ensure the following environment variables are set:

```bash
SECRET_KEY=your-secret-key (SET IN AWS ENV)
DATABASE_URL=postgresql://username:password@host:port/database (TESTING PORTS CAN BE SEEM IN AWS)
```

## 6. Troubleshooting

1. **Container fails to start**: Check if Docker service is running
2. **Database connection fails**: Verify DATABASE_URL configuration
3. **Frontend API requests fail**: Check API_HOSTS configuration in config.ts
4. **IF LOCAL JWT authentication fails**: Clear old tokens in localStorage(AWS)

---

*Last updated: June 2025*
