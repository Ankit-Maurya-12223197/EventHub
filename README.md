# EventHub — Event Ticket Booking System

A full-stack event ticket booking application developed for the Incubyte TDD Kata assessment. EventHub allows users to discover upcoming events, search and filter events, book tickets and manage their bookings. Administrators can create, update and delete events and manage ticket availability.

The application emphasizes clean architecture, test-driven development, secure authentication, database consistency and responsive user interfaces.

## Features

### User Features

- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search events by name and venue.
- Filter by category, date range and ticket price.
- Paginated event search.
- Book multiple tickets.
- View booking history.
- Cancel eligible bookings.
- Responsive interface with loading, error and empty states.

### Administrator Features

- Role-based admin dashboard.
- Event statistics.
- Create and update events.
- Delete eligible events.
- Add available seats.
- Search and manage upcoming events.
- Input validation and conflict handling.

### Business Rules

- Every event has a unique event code.
- Ticket quantities must be positive integers.
- Booking quantities cannot exceed available seats.
- Past events cannot be booked.
- Every booking stores its original ticket price and total price.
- Only the booking owner can cancel a booking.
- Cancellation is allowed only before the event starts.
- Cancelled tickets are returned to available seats.
- A booking cannot be cancelled twice.
- Events with booking history cannot be deleted.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Integration | Fetch API |
| Backend | Node.js, TypeScript, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Backend Testing | Jest, Supertest, MongoDB Memory Server |
| Frontend Testing | Vitest, React Testing Library |
| Version Control | Git, GitHub |

## System Architecture

The application follows a layered client-server architecture.

```mermaid
flowchart TD
    A[React Frontend] --> B[REST API Client]
    B --> C[Express Routes]
    C --> D[Authentication and Authorization]
    D --> E[Controllers]
    E --> F[Services]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
    E --> I[Centralized Error Handler]
```

### Architecture Responsibilities

- Routes define API endpoints and middleware.
- Controllers handle HTTP requests and responses.
- Services implement business logic.
- Models define database schemas and constraints.
- Validators validate incoming requests.
- Middleware handles authentication, authorization and errors.
- React components provide reusable user interface elements.
- Custom hooks manage reusable frontend behavior.

## Database Design

The application uses three primary collections.

```mermaid
erDiagram
    USER ||--o{ BOOKING : creates
    EVENT ||--o{ BOOKING : contains

    USER {
        ObjectId id PK
        string name
        string email UK
        string password
        string role
    }

    EVENT {
        ObjectId id PK
        string eventCode UK
        string name
        string venue
        string category
        Date dateTime
        number ticketPrice
        number availableSeats
    }

    BOOKING {
        ObjectId id PK
        ObjectId userId FK
        ObjectId eventId FK
        number tickets
        number ticketPrice
        number totalPrice
        string status
        Date bookingTime
        Date cancelledAt
    }
```

## Concurrency and Data Integrity

Ticket booking uses a conditional atomic update to ensure that the requested number of tickets does not exceed available seats.

MongoDB transactions ensure that seat availability and booking records are updated together. If either operation fails, the transaction is rolled back.

Cancellation similarly updates booking status and restores seat availability within a transaction.

Unique database indexes enforce unique user emails and event codes.

## Getting Started

### Prerequisites

- Node.js 22 LTS or another compatible supported version.
- npm.
- Git.
- MongoDB Atlas or a local MongoDB replica set.

A MongoDB replica set is required because booking and cancellation operations use transactions.

### Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd Eventhub
```

### Backend Setup

```bash
cd backend
npm ci
cp .env.example .env
```

Configure the MongoDB connection string, JWT secret and administrator credentials in the `.env` file.

Generate a secure JWT secret:

```bash
openssl rand -hex 32
```

Create an administrator account:

```bash
npm run seed:admin
```

Start the backend:

```bash
npm run dev
```

Backend URL:

http://localhost:8080

Health endpoint:

http://localhost:8080/api/health

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Frontend URL:

http://localhost:5173

Register a regular user through the application. Use the configured administrator credentials to access the admin dashboard.

## API Documentation

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/events | Authenticated |
| GET | /api/events/search | Authenticated |
| POST | /api/events | Admin |
| PUT | /api/events/:id | Admin |
| DELETE | /api/events/:id | Admin |
| POST | /api/events/:id/add-seats | Admin |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/events/:id/book | Authenticated |
| GET | /api/bookings/me | Authenticated |
| POST | /api/bookings/:id/cancel | Booking owner |

Protected endpoints require an Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Create Event Example

```json
{
  "eventCode": "EVT101",
  "name": "Technology Conference",
  "venue": "New Delhi",
  "category": "Technology",
  "dateTime": "2027-03-20T10:00:00+05:30",
  "ticketPrice": 499,
  "availableSeats": 100
}
```

### Book Tickets Example

```json
{
  "tickets": 2
}
```

### Add Seats Example

```json
{
  "seats": 50
}
```

### Search Example

```http
GET /api/events/search?category=Technology&minPrice=100&maxPrice=1000&page=1&limit=9
```

## Test-Driven Development

The development workflow uses the Red-Green-Refactor approach:

1. Red: Write a test describing the expected behavior and observe its failure.
2. Green: Implement the functionality required to make the test pass.
3. Refactor: Improve the implementation while preserving passing tests.

The Git commit history documents the development process, including test-first implementation and subsequent improvements.

### Backend Testing

```bash
cd backend
npm test -- --runInBand
npm run test:coverage -- --runInBand
```

Backend tests use an isolated MongoDB test replica set rather than the application database.

### Frontend Testing

```bash
cd frontend
npm test
npm run test:coverage
npm run lint
```

### Test Results

| Test Suite | Passed | Failed | Statement Coverage |
|---|---:|---:|---:|
| Backend | UPDATE | UPDATE | UPDATE |
| Frontend | UPDATE | UPDATE | UPDATE |

Generated test reports are available in the `docs/` directory.

## Application Screenshots

### Homepage

![Homepage](docs/screenshots/homepage.png)

### Login Page

![Login Page](docs/screenshots/login.png)

### Event Dashboard

![Event Dashboard](docs/screenshots/events.png)

### Search and Filtering

![Search and Filtering](docs/screenshots/search.png)

### Ticket Booking

![Ticket Booking](docs/screenshots/booking.png)

### Booking Confirmation

![Booking Confirmation](docs/screenshots/booking-confirmation.png)

### My Bookings

![My Bookings](docs/screenshots/my-bookings.png)

### Admin Dashboard

![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Create Event

![Create Event](docs/screenshots/create-event.png)

### Mobile View

![Mobile View](docs/screenshots/mobile.png)

## My AI Usage

### AI Tools Used

- ChatGPT by OpenAI.

Add any other AI tools actually used during this assessment.

### How I Used AI

I used ChatGPT throughout the development process for assistance with:

- Understanding the assessment requirements.
- Planning the project architecture and implementation roadmap.
- Selecting appropriate backend and frontend technologies.
- Designing MongoDB schemas and REST API endpoints.
- Generating initial implementation code and test cases.
- Understanding test-driven development.
- Implementing authentication and role-based authorization.
- Designing transaction-based booking and cancellation logic.
- Debugging TypeScript, MongoDB and frontend integration issues.
- Developing React components and responsive interfaces.
- Preparing documentation and final submission checklists.

### Reflection on AI Usage

AI assistance helped accelerate project planning, implementation and debugging. It also provided explanations of technical concepts such as database transactions, atomic updates, JWT authentication and test-driven development.

AI-generated suggestions still required verification against the actual application requirements, dependency versions and test results. For example, TypeScript configuration and MongoDB testing compatibility required troubleshooting during development.

Before submission, I reviewed the implementation and verified its behavior through automated and manual testing.

This section should reflect my actual development experience and the extent to which I reviewed, modified and validated AI-generated code.

### AI Transparency

AI-assisted commits include the relevant co-author trailer. Complete AI conversation history is provided in the `prompts/` directory or through the conversation links recorded there.

## Known Limitations and Future Improvements

- The administrator dashboard currently focuses on upcoming events.
- Payment gateway integration is outside the assessment scope.
- Server-side idempotency keys could improve retry safety.
- JWT storage could be improved using a carefully designed HttpOnly cookie-based authentication strategy.
- Dashboard statistics could use dedicated database aggregation endpoints for larger datasets.
- Additional production monitoring and rate limiting could improve operational reliability.

## Author

Ankit Maurya

Developed as part of the Incubyte Event Ticket Booking System TDD Kata assessment.