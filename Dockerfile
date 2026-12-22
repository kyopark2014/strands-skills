# Stage 1: frontend build
FROM node:22-alpine AS frontend
WORKDIR /web
COPY application/web/package.json application/web/package-lock.json ./
RUN npm ci
COPY application/web/ .
RUN npm run build

# Stage 2: Python runtime
FROM --platform=linux/amd64 python:3.13-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    libreoffice poppler-utils pandoc fonts-nanum \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g @modelcontextprotocol/server-filesystem pptxgenjs sharp react react-dom react-icons docx \
    && mkdir -p /app/node_modules \
    && npm install --prefix /app pptxgenjs sharp react react-dom react-icons docx

ENV NODE_PATH=/usr/local/lib/node_modules:/app/node_modules

RUN curl -fsSL https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb -o /tmp/chrome.deb \
    && apt-get update \
    && apt-get install -y --no-install-recommends /tmp/chrome.deb \
    && rm /tmp/chrome.deb \
    && rm -rf /var/lib/apt/lists/*

RUN npx -y mcp-server-fetch-typescript --version 2>/dev/null || true \
    && npx playwright install --with-deps chromium

COPY requirements.txt /app/requirements.txt
RUN pip install --upgrade "setuptools>=83.0.0" \
    && pip install -r /app/requirements.txt \
    && pip install defusedxml lxml "markitdown[pptx]" "browser-use[cli]"

COPY . .
COPY --from=frontend /web/dist /app/application/web/dist

RUN python3 /app/application/mcp_app_views/build.py
RUN pip install --no-cache-dir -r /app/graph/requirements.txt

EXPOSE 8501

HEALTHCHECK CMD curl --fail http://localhost:8501/api/health

ENV PYTHONPATH=/app/application
CMD ["uvicorn", "application.server:app", "--host", "0.0.0.0", "--port", "8501", "--no-server-header"]
