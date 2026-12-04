# EventHub

EventHub is a Spring Boot event discovery and ticket-booking application. Users can browse event listings, view details, save favorites, add comments, and book tickets while tracking seat availability.

## Features

- Browse featured and all available events
- View event details, dates, locations, categories, prices, and comments
- Book tickets with seat-availability checks and generated ticket codes
- List bookings by user or event
- Add and remove favorite events
- Search and filter events through REST endpoints
- Seed demonstration users and events on startup
- Use the H2 database console during development

## Technology

- Java 21
- Spring Boot 4.0.3
- Spring MVC, Spring Data JPA, and Spring Security
- Thymeleaf and Bootstrap 5
- H2 database (default) and PostgreSQL runtime driver
- Bean Validation and Lombok
- Maven Wrapper

## Project structure

```text
EventHub/
├── src/main/java/com/example/eventhub/
│   ├── config/       # Security, exception handling, and seed data
│   ├── controller/   # REST API and Thymeleaf page controllers
│   ├── dto/          # Request payloads
│   ├── model/        # JPA entities and role enum
│   ├── repository/   # Spring Data JPA repositories
│   └── service/      # Event, booking, favorite, and comment logic
├── src/main/resources/
│   ├── application.properties
│   ├── static/       # CSS and other static assets
│   └── templates/    # Thymeleaf pages
├── src/test/java/    # Spring application context test
├── data/             # Local H2 database file
├── mvnw / mvnw.cmd   # Maven Wrapper scripts
└── pom.xml
```

## Getting started

### Prerequisites

- Java 21 or later
- No separate database installation is required; the default configuration uses file-based H2

### Run locally

```bash
git clone https://github.com/Rari1919/EventHub.git
cd EventHub

# macOS or Linux
./mvnw spring-boot:run

# Windows
mvnw.cmd spring-boot:run
```

Open <http://localhost:8080>.

The application uses `./data/eventhubdb` and initializes sample users and events on startup when the database has no users.

### H2 console

Open <http://localhost:8080/h2-console> and connect with:

```text
JDBC URL: jdbc:h2:file:./data/eventhubdb
Username: sa
Password: (empty)
```

## Seeded accounts

The startup initializer creates these demonstration accounts:

| Username | Email | Password | Role |
|---|---|---|---|
| `admin` | `admin@example.com` | `password` | ADMIN |
| `user` | `user@example.com` | `password` | USER |

> These are demo credentials. The current security configuration permits every request; the login page is not an enforced authentication flow.

## Web pages

| Route | Purpose |
|---|---|
| `/` | Home page and featured events |
| `/events-page` | Event listing |
| `/events-page/{id}` | Event details, comments, booking, and favorites |
| `/favorites-page/{userId}` | A user's saved favorites |
| `/tickets-page/{userId}` | A user's bookings |
| `/login-page` | Login template |

## REST API

### Events

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/events` | List all events |
| `GET` | `/api/events/{id}` | Get an event |
| `POST` | `/api/events` | Create an event |
| `PUT` | `/api/events/{id}` | Update an event |
| `DELETE` | `/api/events/{id}` | Delete an event |
| `GET` | `/api/events/search?title=...` | Search by title |
| `GET` | `/api/events/filter/category?category=...` | Filter by category |
| `GET` | `/api/events/filter/location?location=...` | Filter by location |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/bookings` | Create a booking |
| `GET` | `/api/bookings/user/{userId}` | List a user's bookings |
| `GET` | `/api/bookings/event/{eventId}` | List an event's bookings |

Example booking request:

```json
{
  "userId": 2,
  "eventId": 1,
  "quantity": 2
}
```

A booking requires a positive quantity and enough available seats. On success, the application decreases the event's available seat count and generates a UUID ticket code.

### Favorites

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/favorites?userId=2&eventId=1` | Add a favorite |
| `DELETE` | `/api/favorites?userId=2&eventId=1` | Remove a favorite |
| `GET` | `/api/favorites/user/{userId}` | List a user's favorites |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/comments/event/{eventId}` | List comments for an event |
| `POST` | `/api/comments?userId=2&eventId=1&content=Great+event` | Add a comment |

## Testing

Run the test suite with:

```bash
./mvnw test
```

The included Spring Boot test checks that the application context loads.

## Configuration

The default database settings are in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:h2:file:./data/eventhubdb
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
```

The project includes a PostgreSQL runtime driver, but no PostgreSQL-specific profile or datasource configuration is currently defined.

## Development notes

- Spring Security currently permits all requests and disables CSRF.
- Seeded passwords are plain strings; do not use these credentials or settings in a production deployment.
- The `data/` directory contains the local H2 database file, which the application reuses.
