#!/bin/bash
set -e

echo "Starting Spring Boot Backend..."
echo "Java version: $(java -version 2>&1 | head -1)"
echo "Maven version: $(mvn --version | head -1)"

#cd /app/backend

# Clean and build the project
echo "Building Spring Boot application..."
mvn clean package -DskipTests

# Check if jar was created
if [ -f "target/splitwise-backend-1.0.0.jar" ]; then
    echo "Starting application..."
    java -jar target/splitwise-backend-1.0.0.jar
else
    echo "JAR file not found, trying to run with Spring Boot Maven plugin..."
    mvn spring-boot:run
fi