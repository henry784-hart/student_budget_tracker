FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Create a non-root application user
RUN groupadd --system appuser \
    && useradd --system --gid appuser --home-dir /app appuser \
    && mkdir -p /data \
    && chown appuser:appuser /app

COPY backend/requirements.txt ./requirements.txt

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

COPY --chown=appuser:appuser backend/ ./

ENV PORT=5000
ENV DB_PATH=/data/budget.db

EXPOSE 5000

# Run the application without root privileges
USER appuser

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
