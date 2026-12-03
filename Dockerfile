# Step 1: build the React app into plain HTML/CSS/JS files
FROM node:24-slim AS frontend
WORKDIR /app/handbook-frontend
COPY handbook-frontend/package.json handbook-frontend/package-lock.json ./
RUN npm ci
COPY handbook-frontend/ ./
RUN npm run build

# Step 2: the Python backend, which also serves the built React app
FROM python:3.14-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 \
    PYTHONIOENCODING=utf-8 \
    HOST=0.0.0.0

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY agent/ ./agent/
COPY --from=frontend /app/handbook-frontend/dist ./handbook-frontend/dist

EXPOSE 8000
CMD ["python", "agent/main.py", "--web", "--no-browser"]
