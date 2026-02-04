# H5P Module

This module provides H5P content creation, editing, and playback functionality with configurable storage backends.

## Local Development Setup

### 1. Start Required Services

```bash
# Start all required services
docker-compose up -d

# This will start:
# - MongoDB on port 27017
# - S3Proxy on port 11001
# - Redis on port 6380
```

### 2. Configure Environment

Copy the test environment file:

```bash
cp src/assets/.env.test src/assets/.env
```

The configuration includes:

- MongoDB for content metadata
- S3Proxy for content and temporary files
- Redis for optional caching

### 3. Initialize H5P Files

```bash
# Create required directories
mkdir -p h5p/libraries h5p/content h5p/temp h5p/user-data

# Download H5P core files (or use the provided script)
./download-core.sh
```

## Storage Configuration

### MongoDB Storage

- Content metadata stored in MongoDB
- Database: h5p (default)
- Collection: h5p_content
- Local credentials: root/password

### S3Proxy Storage

- Content and temporary files stored in S3Proxy
- Endpoint: http://localhost:11001
- No authentication required for local development
- Buckets created automatically:
  - h5p-content: For content files
  - h5p-temp: For temporary files

### Local Redis Cache

- Optional caching layer
- Default port: 6379
- No authentication in development

## API Endpoints

### Content Management

```
POST   /h5p              # Create new H5P content
GET    /h5p              # List all H5P content
GET    /h5p/:id/edit     # Get content for editing
PATCH  /h5p/:id          # Update content
DELETE /h5p/:id          # Delete content
GET    /h5p/:id/play     # Play content
```

## Storage Directory Structure

```
h5p/
├── core/               # H5P core files
├── editor/            # H5P editor files
├── libraries/         # H5P content type libraries
├── content/           # Local content files (fallback)
├── temp/             # Local temporary files (fallback)
└── user-data/        # User-specific data
```

## Local Development Configuration

The test environment (.env.test) is configured with:

```env
# MongoDB Configuration
H5P_MONGODB_URL=mongodb://root:password@localhost:27017
H5P_MONGODB_USER=root
H5P_MONGODB_PASSWORD=password

# S3 Configuration (using s3proxy)
H5P_AWS_ACCESS_KEY_ID=dummy
H5P_AWS_SECRET_ACCESS_KEY=dummy
H5P_AWS_REGION=us-east-1
H5P_AWS_S3_ENDPOINT=http://localhost:11001


# Redis Cache Configuration
H5P_CACHE=redis
H5P_REDIS_HOST=localhost
H5P_REDIS_PORT=6380
```

## Troubleshooting

### The specified bucket does not exist. NoSuchBucket: The specified bucket does not exist

This means that the bucket, that is supposed to be created automatically is not present. Run

```
curl -X PUT http://localhost:11001/crosscom-its-local-bucket
curl -X PUT http://localhost:11001/h5p-content
curl -X PUT http://localhost:11001/h5p-temp
```

And replace 11001 with the correct port if necessary.

### Storage Services

1. Check MongoDB connection:

```bash
mongosh mongodb://root:password@localhost:27017/h5p
```

2. Verify S3Proxy buckets:

```bash
# List buckets
curl -X GET http://localhost:11001

# Check specific bucket
curl -X GET http://localhost:11001/h5p-content
```

3. Test Redis connection:

```bash
redis-cli ping
```

### Common Issues

1. MongoDB connection fails:

   - Ensure MongoDB container is running: `docker ps`
   - Check credentials in .env file
   - Verify port mapping: `docker-compose ps mongodb`

2. S3Proxy issues:

   - Check if buckets were created: `curl -X GET http://localhost:11001`
   - Verify container logs: `docker logs crosscom-its-s3proxy`
   - Try recreating buckets manually using curl

3. Redis connection fails:
   - Check if Redis is running: `docker ps | grep redis`
   - Try connecting manually: `redis-cli`
   - Verify port is available: `netstat -an | grep 6380`
