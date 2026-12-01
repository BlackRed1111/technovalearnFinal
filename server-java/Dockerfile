
# Etapa 1: compilar el backend
FROM maven:3.9.9-eclipse-temurin-17 AS build

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn -B -DskipTests clean package

# Etapa 2: ejecutar el backend
FROM eclipse-temurin:17-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 10000

ENTRYPOINT ["sh", "-c", "java -Xms64m -Xmx300m -XX:MaxMetaspaceSize=128m -XX:+UseSerialGC -jar app.jar --server.port=${PORT:-10000}"]
