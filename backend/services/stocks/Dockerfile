# Dockerfile for stocks-service
FROM python:3.10-slim

WORKDIR /app

# Copy requirements and install dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy all application files
COPY . .

# Set executable permissions for startup scripts
RUN chmod +x start.sh start_cloud.sh

# Add the current directory to PYTHONPATH
ENV PYTHONPATH=/app

# Environment variable controls deployment mode
ENV DEPLOYMENT_MODE=local

EXPOSE 5002

# Choose startup script based on deployment mode
# Local mode: use start.sh (web service only, update service runs independently)
# Cloud mode: use start_cloud.sh (web + update service integrated)
CMD if [ "$DEPLOYMENT_MODE" = "cloud" ]; then \
        ./start_cloud.sh; \
    else \
        ./start.sh; \
    fi
