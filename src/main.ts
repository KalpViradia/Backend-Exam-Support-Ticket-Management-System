import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Support Ticket Management API')
    .setDescription(
      `Support Ticket Management — Student Project Assignment

Overview:
Build a backend for a company helpdesk system where employees raise tickets, support staff handle them, and managers track everything.
The API follows REST principles.

Goals & Requirements:
- Implement authentication (JWT) and secure password hashing (bcrypt).
- Enforce Role-Based Access Control (MANAGER, SUPPORT, USER) at the API layer.
- Implement the database schema with at least these tables: Users, Roles, Tickets, TicketComments, TicketStatusLogs.
- Implement ticket lifecycle and logging: OPEN → IN_PROGRESS → RESOLVED → CLOSED, with each change recorded in TicketStatusLogs.
- Validate inputs (title >=5 chars, description >=10 chars) and require enum values for status/priority.
- Provide a Swagger UI for API exploration.

Deliverables:
- Working backend with routes for authentication, user management (MANAGER), ticket creation/viewing/assignment/status changes, and comments.
- Swagger documentation accessible at /docs. (optional)
- README with setup and run instructions.

Grading checklist:
- Correct RBAC enforcement and proper HTTP status codes (401/403/404/400/201/204).
- Proper DB relationships and constraints.
- Validation and status transition enforcement.
- Secure password handling and JWT usage.

Endpoint access matrix:

| Endpoint | Method | Roles allowed |
|---|---|---|
| /auth/login | POST | Public (no auth) |
| /users | POST | MANAGER |
| /users | GET | MANAGER |
| /tickets | POST | USER, MANAGER |
| /tickets | GET | MANAGER (all), SUPPORT (assigned), USER (own) |
| /tickets/{id}/assign | PATCH | MANAGER, SUPPORT |
| /tickets/{id}/status | PATCH | MANAGER, SUPPORT |
| /tickets/{id} | DELETE | MANAGER |
| /tickets/{id}/comments | POST | MANAGER; SUPPORT if assigned; USER if owner |
| /tickets/{id}/comments | GET | MANAGER; SUPPORT if assigned; USER if owner |
| /comments/{id} | PATCH | MANAGER or comment author |
| /comments/{id} | DELETE | MANAGER or comment author |

Validation & business rules:
- Title minimum length: 5 characters.
- Description minimum length: 10 characters.
- Priority and Status must be valid enums.
- Status transitions only allowed: OPEN → IN_PROGRESS → RESOLVED → CLOSED (each step forward).
- Tickets cannot be assigned to users with role USER.
- Passwords must be stored hashed (bcrypt).
- All protected endpoints require a valid JWT in Authorization header: Bearer <token>.

Database Schema

### roles
| Column | Type | Constraints |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| name | ENUM('MANAGER','SUPPORT','USER') | NOT NULL, UNIQUE |

### users
| Column | Type | Constraints |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| name | VARCHAR(255) | NOT NULL |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| password | VARCHAR(255) | NOT NULL (store bcrypt hash) |
| role_id | INT | NOT NULL, FOREIGN KEY → roles(id) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### tickets
| Column | Type | Constraints |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| title | VARCHAR(255) | NOT NULL |
| description | TEXT | NOT NULL |
| status | ENUM('OPEN','IN_PROGRESS','RESOLVED','CLOSED') | DEFAULT 'OPEN' |
| priority | ENUM('LOW','MEDIUM','HIGH') | DEFAULT 'MEDIUM' |
| created_by | INT | NOT NULL, FOREIGN KEY → users(id) |
| assigned_to | INT | NULL, FOREIGN KEY → users(id) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### ticket_comments
| Column | Type | Constraints |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| ticket_id | INT | FOREIGN KEY → tickets(id), ON DELETE CASCADE |
| user_id | INT | FOREIGN KEY → users(id) |
| comment | TEXT | NOT NULL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### ticket_status_logs
| Column | Type | Constraints |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| ticket_id | INT | FOREIGN KEY → tickets(id), ON DELETE CASCADE |
| old_status | ENUM('OPEN','IN_PROGRESS','RESOLVED','CLOSED') | NOT NULL |
| new_status | ENUM('OPEN','IN_PROGRESS','RESOLVED','CLOSED') | NOT NULL |
| changed_by | INT | FOREIGN KEY → users(id) |
| changed_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

Relationships:
- users.role_id → roles.id (many-to-one)
- tickets.created_by → users.id (many-to-one)
- tickets.assigned_to → users.id (many-to-one, nullable)
- ticket_comments.ticket_id → tickets.id (many-to-one)
- ticket_comments.user_id → users.id (many-to-one)
- ticket_status_logs.ticket_id → tickets.id (many-to-one)
- ticket_status_logs.changed_by → users.id (many-to-one)`,
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints (login)')
    .addTag('Users', 'User management (MANAGER only)')
    .addTag(
      'Tickets',
      'Create, view, assign, update status, and delete tickets',
    )
    .addTag('Comments', 'Add, list, edit, and delete ticket comments')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
