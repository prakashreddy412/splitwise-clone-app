#!/bin/bash

# Build the Spring Boot application
echo "Building Spring Boot application..."
./mvnw clean package -DskipTests

# Start the application
echo "Starting Spring Boot application..."
java -jar target/splitwise-backend-1.0.0.jar