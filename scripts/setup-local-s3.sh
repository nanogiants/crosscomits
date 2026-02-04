#!/bin/bash

# Setup script for local S3 buckets using S3Proxy
# This script creates the required S3 buckets for local development

set -e

S3_ENDPOINT="http://localhost:11001"
BUCKETS=("crosscom-its-local-bucket" "h5p-content" "h5p-temp")

echo "Setting up local S3 buckets..."

# Check if S3Proxy is running
if ! curl -s "$S3_ENDPOINT" > /dev/null; then
    echo "Error: S3Proxy is not running on $S3_ENDPOINT"
    echo "Please start your Docker services first: docker-compose up -d"
    exit 1
fi

# Configure AWS CLI for local development (if aws cli is available)
if command -v aws &> /dev/null; then
    echo "Configuring AWS CLI for local development..."
    aws configure set aws_access_key_id test
    aws configure set aws_secret_access_key test
    aws configure set region us-east-1
    
    # Create buckets using AWS CLI
    for bucket in "${BUCKETS[@]}"; do
        echo "Creating bucket: $bucket"
        if aws --endpoint-url="$S3_ENDPOINT" s3 mb "s3://$bucket" 2>/dev/null; then
            echo "✓ Created bucket: $bucket"
        else
            echo "✓ Bucket already exists: $bucket"
        fi
    done
else
    # Fallback to curl if AWS CLI is not available
    echo "AWS CLI not found, using curl..."
    for bucket in "${BUCKETS[@]}"; do
        echo "Creating bucket: $bucket"
        if curl -s -X PUT "$S3_ENDPOINT/$bucket" > /dev/null; then
            echo "✓ Created bucket: $bucket"
        else
            echo "! Failed to create bucket: $bucket (may already exist)"
        fi
    done
fi

echo ""
echo "Local S3 setup complete!"
echo "You can now access your buckets at: $S3_ENDPOINT"
echo ""
echo "Available buckets:"
for bucket in "${BUCKETS[@]}"; do
    echo "  - $bucket"
done
