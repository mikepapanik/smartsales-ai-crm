# SmartSales AI CRM

SmartSales AI CRM is a full-stack customer relationship management platform built to support lead tracking, task organization, internal sales collaboration, and AI-assisted decision support. The application allows authenticated users to manage leads across multiple pipeline stages, record lead-specific notes, monitor follow-up tasks, and generate AI-powered lead summaries based on CRM activity and stored business context.

The project combines a React frontend with a Java Spring Boot backend and MySQL database persistence. It includes JWT-based authentication, role-based authorization, an admin workspace for account oversight, structured JSON error handling, backend unit testing, and externalized configuration for sensitive values. Overall, the project is designed to present a more realistic business application than a basic CRUD demo by focusing on practical workflows, security, maintainability, and a polished user experience.

---
## Contents

- [Key Highlights](#key-highlights)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Database Overview](#database-overview)
- [Project Structure](#project-structure)
- [User Roles](#user-roles)
- [Main Modules](#main-modules)
- [Screenshots](#screenshots)
- [Setup Instructions](#setup-instructions)
- [Environment Configuration](#environment-configuration)
- [Testing](#testing)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Key Highlights

- JWT-based authentication and protected routes
- Lead, task, and note management
- AI-powered lead summaries
- Role-based admin functionality
- Spring Boot service-layer architecture
- Unit testing with JUnit and Mockito
- Externalized configuration for sensitive values

---

## Features

### Authentication & Security
- User registration and login
- JWT-based authentication
- Protected frontend and backend routes
- Role-based access control with `ROLE_USER` and `ROLE_ADMIN`
- Externalized configuration for secrets and environment values

### Lead Management
- Create, view, update, and delete leads
- Track lead status across multiple sales pipeline stages
- Store lead company, role, source, estimated value, and follow-up dates
- Review full lead details on a dedicated page

### Lead Notes
- Add internal notes for each lead
- View interaction history
- Delete notes when needed
- Use note history as input for AI-generated summaries

### AI Summary
- Generate AI-assisted lead summaries
- Combine lead profile data, CRM notes, and pipeline context
- Produce concise business-style summaries with priority and next-step guidance

### Task Management
- Create, edit, delete, and filter tasks
- Associate tasks with lead workflows
- Track task status and deadlines

### Admin Workspace
- View all users
- Promote users to admin
- Remove admin role from other users
- Activate and deactivate accounts
- Restrict administrative actions to `ROLE_ADMIN`

### Testing & Reliability
- Unit tests for key backend services
- Structured JSON error handling
- Layered backend design for maintainability

---

## Tech Stack

### Frontend
- React
- React Router
- Axios
- Context API

### Backend
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- Maven

### Database
- MySQL

### Authentication
- JWT (JSON Web Tokens)

### Testing
- JUnit 5
- Mockito

---

## Database Overview

The application uses MySQL as its relational database layer. It stores user accounts, role mappings, lead records, lead notes, and task data required for the CRM workflow.

Main tables include:
- `users`
- `user_roles`
- `leads`
- `lead_notes`
- `tasks`

These tables support authentication, authorization, pipeline management, internal note history, and task-based follow-up workflows.

---

## Project Structure

```text
smartsales-ai-crm/
├── smartsales-backend/
│   ├── src/main/java/com/example/smartsalescrm/
│   │   ├── ai
│   │   ├── config
│   │   ├── controller
│   │   ├── dto
│   │   ├── entity
│   │   ├── exception
│   │   ├── repository
│   │   ├── security
│   │   └── service
│   ├── src/main/resources/
│   ├── src/test/java/com/example/smartsalescrm/
│   └── pom.xml
├── smartsales-frontend/
│   ├── public/
│   ├── src/
│   │   ├── api
│   │   ├── assets
│   │   ├── components
│   │   ├── context
│   │   ├── layouts
│   │   ├── pages
│   │   └── routes
│   ├── package.json
│   └── index.html
├── screenshots/
├── README.md
└── .gitignore
```

---

## User Roles

### ROLE_USER
Standard authenticated CRM user with access to:
- Dashboard
- Leads
- Lead details
- Tasks
- Lead notes
- AI summaries

### ROLE_ADMIN
Includes all standard user permissions plus:
- Admin workspace
- User management
- Role assignment and removal
- Account activation and deactivation
- Administrative oversight of platform users

---

## Main Modules

### Dashboard
Displays key CRM overview metrics and quick pipeline indicators to help users monitor activity and performance at a glance.

### Leads
Allows users to create, manage, update, and monitor lead records across the sales pipeline, including business details, value, source, and follow-up information.

### Lead Details
Provides a detailed lead view with CRM data, internal notes, AI-generated summaries, and lead editing functionality in one dedicated workspace.

### Tasks
Supports operational follow-up through task creation, status tracking, deadline management, and workflow organization.

### Admin Page
Provides protected administrative functionality for user management, role control, and account activation or deactivation.

---

## Screenshots

Below are selected screenshots from the application interface.

### Login Page
![Login Page](./screenshots/01-login-page.png)

### Register Page
![Register Page](./screenshots/02-register-page.png)

### Dashboard
![Dashboard](./screenshots/03-dashboard-page.png)

### Leads Page
![Leads Page](./screenshots/04-leads-page.png)

### Lead Details
![Lead Details](./screenshots/05-lead-details-page.png)

### Tasks Page
![Tasks Page](./screenshots/06-tasks-page.png)

### Admin Page
![Admin Page](./screenshots/07-admin-page.png)

### AI Summary
![AI Summary](./screenshots/08-ai-summary.png)

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/mikepapanik/smartsales-ai-crm.git
cd smartsales-ai-crm
```

### 2. Run the backend

```bash
cd smartsales-backend
mvn clean install
mvn spring-boot:run
```

### 3. Run the frontend

```bash
cd smartsales-frontend
npm install
npm run dev
```

---

## Environment Configuration

The backend uses externalized configuration for sensitive values such as database credentials and JWT settings. This helps keep secrets outside the repository and makes the application easier to configure across different environments.

Expected environment-backed values include:
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION`

Example backend configuration:

```properties
spring.application.name=smartsales-backend

spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=8080

app.jwt.secret=${JWT_SECRET}
app.jwt.expiration=${JWT_EXPIRATION:86400000}
```

Sensitive local values should be stored outside the repository.

---

## Testing

The project includes backend unit tests for core service-layer functionality to improve reliability and verify key business logic.

Current tested areas include:
- `AuthService`
- `AdminService`
- `AiService`

Run tests with:

```bash
cd smartsales-backend
mvn test
```

---

## Future Improvements

Potential future improvements include:
- Cloud deployment
- Dashboard analytics and charts
- Audit logging
- Pagination and sorting
- Email reminders and notifications
- Deeper AI integrations using external LLM APIs
- File attachments for leads and notes

---

## Author

**Michail Papanikolas**

GitHub: [mikepapanik](https://github.com/mikepapanik)  
LinkedIn: [Michail Papanikolas](https://www.linkedin.com/mikepapanik)  
Website: [www.mp-tech.gr](https://www.mp-tech.gr)

