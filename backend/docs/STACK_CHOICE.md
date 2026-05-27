# Backend Stack Choice (Lab Justification)

## Selected Stack
**Node.js + Express + Sequelize ORM + SQLite + Vitest/Supertest**

## Evaluation Criteria
1. Free and easy to run in lab environments
2. Fast setup for CRUD REST APIs
3. Clean separation of routes, controllers, and business logic
4. Good testing ecosystem and code coverage support
5. Relational persistence with ORM-managed schema creation

## Compared Options (high-level)
1. Node.js + Express
2. Java + Spring Boot
3. Python + FastAPI

## Why this choice for this lab
- Minimal boilerplate, so focus stays on architecture and validation logic
- Very fast iteration for CRUD + tests
- Strong testing story (`Vitest` + `Supertest`) for required coverage
- Sequelize maps the `Trip` domain object to a relational table without manually creating SQL tables

## Assignment Fit
- Supports full REST CRUD endpoints
- Supports server-side pagination
- Supports strict server-side validation
- Supports Assignment 3 persistence requirement with a relational SQLite database
