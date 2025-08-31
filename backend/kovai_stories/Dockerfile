# Use Eclipse Temurin JDK 21 for building
FROM eclipse-temurin:21-jdk AS builder

WORKDIR /app

# Copy Maven wrapper and make it executable
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .

RUN chmod +x mvnw
RUN ./mvnw dependency:go-offline -B

# Copy the source
COPY src src

# Build the app
RUN ./mvnw package -DskipTests

# Runtime image
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=builder /app/target/*.jar app.jar

# Render injects PORT, don’t hardcode it
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
