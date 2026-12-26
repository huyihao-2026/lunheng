FROM python:3.11-slim
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir --only-binary=:all: -r requirements.txt
COPY models.py server.py ./
ENV OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=1
CMD ["sh", "-ec", "python models.py && exec uvicorn server:app --host 0.0.0.0 --port 8010 --workers 1 --no-access-log"]
