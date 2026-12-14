# Inventory and Order Management System

A cloud-native, containerised inventory and order management application designed to streamline product management, inventory tracking and order processing.

## Overview

The Inventory and Order Management System provides a centralised platform for managing products, monitoring stock levels, processing customer orders and maintaining order records.

The solution uses a three-tier architecture comprising a React frontend, Python Flask backend and MySQL database.

## Core Features

- Product creation, retrieval, updating and deletion.
- Inventory and stock quantity management.
- Customer order creation and processing.
- Order history and status tracking.
- Inventory overview and dashboard.
- Automatic stock updates following successful orders.
- Validation to prevent orders exceeding available stock.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Backend | Python Flask |
| Database | MySQL 8.4 |
| Web Server | Nginx |
| Containerisation | Docker |
| Container Orchestration | Docker Compose |
| Cloud Infrastructure | AWS |
| Version Control | Git and GitHub |
| CI/CD | GitHub Actions |

## Application Architecture

The application follows a three-tier architecture:

- **Presentation Tier:** React frontend served through Nginx.
- **Application Tier:** Python Flask backend exposing REST API endpoints.
- **Data Tier:** MySQL relational database for storing product and order information.

## Docker Implementation

The application has been containerised using Docker, with Docker Compose managing the three application services.

### Docker Containers

| Service | Container | Description |
|---|---|---|
| Frontend | inventory-frontend-container | React application built with Node.js and served using Nginx. |
| Backend | inventory-backend-container | Python Flask application providing REST API functionality. |
| Database | inventory-database-container | MySQL database storing products, orders and order items. |

### Docker Configuration

- Created separate Dockerfiles for the frontend and backend.
- Implemented a multi-stage Docker build for the React frontend using Node.js and Nginx.
- Configured Docker Compose to build, start and manage all three services.
- Configured backend-to-database communication using the Docker Compose service name.
- Used environment variables to manage database connection settings and credentials.
- Configured a named Docker volume for persistent MySQL storage.
- Implemented a MySQL health check to ensure the database is ready before the backend starts.

### Application Ports

| Service | Host Port | Container Port |
|---|---:|---:|
| Frontend | 3000 | 80 |
| Backend | 5000 | 5000 |
| Database | 3307 | 3306 |

### Running the Application with Docker

**Prerequisites**

- Docker Engine
- Docker Compose

**Setup**

1. Clone the repository:

   `git clone https://github.com/zainah22/aws-three-tier-app.git`

2. Navigate to the project directory:

   `cd aws-three-tier-app`

3. Create a `.env` file in the project root and configure the following variables:

   ```env
   MYSQL_ROOT_PASSWORD=your_root_password
   MYSQL_DATABASE=inventory_db
   MYSQL_USER=inventory_app
   MYSQL_PASSWORD=your_app_password
   ```

4. Build and start the application:

   `docker compose up -d --build`

5. Verify running containers:

   `docker compose ps`

6. Access the application:

   `http://localhost:3000`

### Useful Docker Commands

| Command | Description |
|---|---|
| `docker compose up -d --build` | Build and start all services. |
| `docker compose ps` | View container status. |
| `docker compose logs` | View service logs. |
| `docker compose logs backend` | View backend logs. |
| `docker compose down` | Stop and remove containers. |

The MySQL database uses a named Docker volume to preserve data when containers are stopped or recreated.

## AWS Architecture

The application uses the following AWS services:

- **Amazon S3:** Static frontend hosting and object storage.
- **Amazon EC2:** Application hosting.
- **Amazon RDS:** Managed MySQL database.
- **Application Load Balancer:** Application traffic distribution.
- **Amazon ECR:** Docker image registry.
- **Amazon VPC:** Network isolation and infrastructure security.
- **Amazon CloudWatch:** Application and infrastructure monitoring.

## Deployment and Infrastructure

The solution incorporates containerised application services, cloud-based infrastructure, automated deployment workflows and secure database connectivity.

## Project Documentation

Architecture diagrams, deployment procedures, configuration details and operational documentation are maintained in this repository.
