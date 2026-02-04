#/bin/sh

# This script is used to set the version of the project.

# Usage: ./version.sh <version>
# Example: ./version.sh 1.0.0
# This will set the version to 1.0.0
# Check if the version argument is provided
if [ -z "$1" ]; then
    echo "Error: No version provided."
    echo "Usage: ./version.sh <version>"
    exit 1
fi

npx nx release version $1
