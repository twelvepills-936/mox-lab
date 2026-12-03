# Stage 1: Build React frontend and Go binary
FROM golang:1.26-alpine AS builder
RUN apk add --no-cache nodejs npm

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ENV NODE_OPTIONS="--max-old-space-size=384"
RUN npm run build

WORKDIR /app/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN mkdir -p ./static && cp -r /app/frontend/dist/. ./static/
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /mox-lab .

# Stage 2: Minimal runtime image
FROM alpine:3.21
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
COPY --from=builder /mox-lab /app/mox-lab
ENV PORT=8080
EXPOSE 8080
CMD ["/app/mox-lab"]
