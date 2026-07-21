# API Contract & Frontend Requirements Specification
## Ticket Management Module

This document defines the official API contract between the React frontend and the Spring Boot backend. The backend developer should implement the REST API endpoints and data models according to the schemas, validation rules, and expectations outlined below.

---

## 1. Feature Overview

The Ticket Management module supports the lifecycle of IT support requests, handling interactions between three user roles: **Employees** (requesters), **Agents** (solvers), and **Admins** (coordinators).

```mermaid
graph TD
    A[Employee creates Ticket] --> B[Admin monitors & assigns Ticket]
    B --> C[Agent moves Ticket to In Progress]
    C --> D[Agent/Admin replies with Comments]
    D --> E[Timeline captures all audit events]
    C --> F[Agent resolves Ticket]
    F --> G[Ticket Closed / Archived]
```

### Detailed User Flow
1. **Ticket List**: 
   - Employees view their submitted tickets (Employee Dashboard).
   - Agents view their assigned tickets and the unassigned team queue.
   - Admins view all tickets across the organization with advanced search, filtering, and sorting capabilities.
2. **Ticket Detail**: 
   - Clicking a ticket opens its detail view, fetching the core ticket details, its complete flat comment history, and its timeline of audit activities.
3. **Comments**: 
   - Users communicate on a ticket via threaded comments. The UI displays nested reply chains mapped by a parent-child relationship.
4. **Activity Timeline**: 
   - Beside the comments, a reverse-chronological timeline lists every change made to the ticket (status updates, assignments, comments posted, closures) to maintain a complete history.

---

## 2. Routes

The frontend routes are configured using `react-router-dom`. The following table lists each route, the required data payload, and access permissions.

| Frontend Route | Description | Access Role(s) | Required Backend Data & APIs |
| :--- | :--- | :--- | :--- |
| `/login` | Public login interface. | Any (Anonymous) | `POST /api/auth/login` (Returns JWT & User Info) |
| `/employee/dashboard` | List of tickets submitted by the logged-in employee. | `EMPLOYEE` | `GET /api/tickets?assignee=SELF` |
| `/employee/new-ticket` | Multi-field form to raise a new support ticket. | `EMPLOYEE` | `POST /api/tickets` (Create ticket) |
| `/agent/dashboard` | List of unassigned and active tickets in the team queue. | `AGENT` | `GET /api/tickets?status=OPEN,IN_PROGRESS&assignee=UNASSIGNED` |
| `/agent/tickets` | Tickets assigned directly to the current agent. | `AGENT` | `GET /api/tickets?assignee=SELF` |
| `/agent/leaderboard` | Leaderboard and performance points for gamified resolution. | `AGENT` | `GET /api/agent/leaderboard` |
| `/agent/analytics` | Personal resolution time and customer satisfaction metrics. | `AGENT` | `GET /api/performance` |
| `/admin/dashboard` | Main operational metrics card grid. | `ADMIN` | `GET /api/operations/metrics` |
| `/admin/tickets` | Global ticket management table with search and filtering. | `ADMIN` | `GET /api/tickets` (Supports Pagination, Sorting, Filters) |
| `/admin/tickets/:ticketId` | Details of a ticket, comments, and activities. | `ADMIN` | `GET /api/tickets/{id}`<br>`GET /api/tickets/{id}/comments`<br>`GET /api/tickets/{id}/activities` |

---

## 3. Required Backend APIs

All endpoints require JWT authorization passed in the HTTP request header:
`Authorization: Bearer <jwt_token>`

### 3.1 Authentication
#### `POST /api/auth/login`
* **Purpose**: Authenticates credentials and issues an access token.
* **Authentication Required**: No.
* **Request Body**:
  ```json
  {
    "email": "admin@test.com",
    "password": "hashed_or_plain_password"
  }
  ```
* **Response Body (200 OK)**:
  ```json
  {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "role": "ADMIN",
    "user": {
      "id": "usr_99824",
      "name": "Admin User",
      "email": "admin@test.com",
      "avatar": "AU"
    }
  }
  ```
* **Error Responses**:
  - `401 Unauthorized` (Invalid credentials)

---

### 3.2 Tickets Core APIs
#### `GET /api/tickets`
* **Purpose**: Retrieve a paginated, filtered, and sorted list of tickets.
* **Authentication Required**: Yes.
* **Query Parameters**:
  * `page` (integer, optional, default: `0`): 0-indexed page number.
  * `size` (integer, optional, default: `10`): Number of items per page.
  * `sort` (string, optional, default: `"createdAt,desc"`): Sorting parameters.
  * `status` (string, optional): Filter by ticket status (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`).
  * `priority` (string, optional): Filter by priority (`LOW`, `MEDIUM`, `HIGH`, `URGENT`).
  * `assignee` (string, optional): Filter by assignee user ID. Special values: `UNASSIGNED` (unassigned queue), `SELF` (assigned to current logged-in user).
  * `search` (string, optional): Text matching subject/title or ID.
* **Response Body (200 OK)**:
  *(See Section 7 for full paginated JSON structure)*

#### `POST /api/tickets`
* **Purpose**: Submit a new ticket (Raised by Employees).
* **Authentication Required**: Yes.
* **Request Body**:
  ```json
  {
    "subject": "VPN connection drops every 15m",
    "category": "NetworkIssue",
    "priority": "MEDIUM",
    "description": "The VPN drops connection when using home wifi. office ethernet works fine.",
    "attachment": {
      "name": "error_log.txt",
      "size": 10422
    }
  }
  ```
* **Response Body (201 Created)**:
  *(See Section 5 for response payload)*

#### `GET /api/tickets/{id}`
* **Purpose**: Fetch details of a specific ticket.
* **Authentication Required**: Yes.
* **Path Variables**:
  * `id` (string): The unique ticket identifier.
* **Response Body (200 OK)**:
  *(See Section 5 for model structure)*
* **Error Responses**:
  - `404 Not Found` (Ticket does not exist)

#### `PATCH /api/tickets/{id}`
* **Purpose**: Partially update ticket attributes (e.g., reassign, update status, change priority).
* **Authentication Required**: Yes.
* **Path Variables**:
  * `id` (string): The unique ticket identifier.
* **Request Body**:
  *(Provide only fields to update)*
  ```json
  {
    "status": "IN_PROGRESS",
    "assignedToId": "usr_2011",
    "priority": "HIGH"
  }
  ```
* **Response Body (200 OK)**:
  *(Returns the complete updated Ticket model)*

---

### 3.3 Comments & Mentions
#### `GET /api/tickets/{id}/comments`
* **Purpose**: Fetch comments for a ticket.
* **Authentication Required**: Yes.
* **Path Variables**:
  * `id` (string): Ticket ID.
* **Response Body (200 OK)**:
  *(Returns a flat list of comments ordered oldest first. Frontend threads them)*
  *(See Section 5 for list payload)*

#### `POST /api/tickets/{id}/comments`
* **Purpose**: Create a comment or submit a nested reply.
* **Authentication Required**: Yes.
* **Path Variables**:
  * `id` (string): Ticket ID.
* **Request Body**:
  ```json
  {
    "parentId": "comm_88301",
    "message": "Let me test the firewall on the gateway. @John could you check the logs?"
  }
  ```
* **Response Body (201 Created)**:
  *(Returns the newly created Comment object)*

---

### 3.4 Activity Timeline
#### `GET /api/tickets/{id}/activities`
* **Purpose**: Fetch the audit trail / change history of the ticket.
* **Authentication Required**: Yes.
* **Path Variables**:
  * `id` (string): Ticket ID.
* **Response Body (200 OK)**:
  *(See Section 5 for Activity List structure)*

---

## 4. Data Models

### 4.1 Ticket
| Field Name | Data Type | Nullability | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Required | Unique identifier (UUID). |
| `title` | `string` | Required | Subject line of the ticket. |
| `description` | `string` | Required | Detailed description of the issue. |
| `category` | `string` | Required | E.g., `Technical`, `SoftwareIssue`, `NetworkIssue`, `AccessRequest`, `Other`. |
| `status` | `Status` | Required | Current lifecycle phase (Enum). |
| `priority` | `Priority` | Required | Level of urgency (Enum). |
| `createdBy` | `User` | Required | The user who created the ticket. |
| `assignedTo` | `User` | Nullable | The agent assigned to handle the ticket. |
| `attachment` | `Attachment` | Nullable | Metadata of uploaded file context. |
| `createdAt` | `string` | Required | ISO-8601 UTC timestamp. |
| `updatedAt` | `string` | Required | ISO-8601 UTC timestamp. |

### 4.2 Comment
| Field Name | Data Type | Nullability | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Required | Unique identifier (UUID). |
| `ticketId` | `string` | Required | Reference to the associated ticket. |
| `parentId` | `string` | Nullable | Reference to parent comment ID if nested reply. |
| `user` | `User` | Required | User who wrote the comment. |
| `message` | `string` | Required | Text body content (supports @mentions). |
| `timestamp` | `string` | Required | ISO-8601 UTC timestamp. |

### 4.3 Activity
| Field Name | Data Type | Nullability | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Required | Unique identifier (UUID). |
| `actor` | `User` | Required | The user who performed the action (or "System"). |
| `action` | `string` | Required | Standard event type (Enum: `TICKET_CREATED`, `STATUS_CHANGED`, etc.). |
| `oldValue` | `string` | Nullable | Previous state value (if status/priority changed). |
| `newValue` | `string` | Nullable | New state value. |
| `createdAt` | `string` | Required | ISO-8601 UTC timestamp. |

### 4.4 User
| Field Name | Data Type | Nullability | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Required | Unique identifier. |
| `name` | `string` | Required | Full display name. |
| `email` | `string` | Required | Email address. |
| `role` | `string` | Required | Role value: `EMPLOYEE`, `AGENT`, or `ADMIN`. |
| `avatar` | `string` | Required | 2-character initials string or image URL. |

### 4.5 Priority (Enum)
* Type: `string`
* Supported Values: `LOW`, `MEDIUM`, `HIGH`, `URGENT`

### 4.6 Status (Enum)
* Type: `string`
* Supported Values: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`

### 4.7 Mention
When comments contain mentions (e.g. `@John`), the frontend highlights them dynamically. To support server-side notifications, the backend can parse mentions or expect:
| Field Name | Data Type | Nullability | Description |
| :--- | :--- | :--- | :--- |
| `userId` | `string` | Required | ID of the user tagged. |
| `userName` | `string` | Required | Username matched. |

---

## 5. Sample JSON Responses

### 5.1 `GET /api/tickets/{id}`
```json
{
  "id": "tkt_101b92c",
  "title": "Login issue with SSO redirection loop",
  "category": "Technical",
  "description": "Users are experiencing intermittent issues logging in through SSO. The redirect loop happens on Chrome and Safari browsers.",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "createdBy": {
    "id": "usr_5501",
    "name": "Jane Doe",
    "email": "jane.doe@company.com",
    "role": "EMPLOYEE",
    "avatar": "JD"
  },
  "assignedTo": {
    "id": "usr_2011",
    "name": "Alice Agent",
    "email": "alice.agent@company.com",
    "role": "AGENT",
    "avatar": "AL"
  },
  "attachment": null,
  "createdAt": "2026-07-15T09:30:00Z",
  "updatedAt": "2026-07-15T11:00:00Z"
}
```

### 5.2 `GET /api/tickets/{id}/comments`
```json
[
  {
    "id": "comm_88301",
    "ticketId": "tkt_101b92c",
    "parentId": null,
    "user": {
      "id": "usr_5501",
      "name": "Jane Doe",
      "email": "jane.doe@company.com",
      "role": "EMPLOYEE",
      "avatar": "JD"
    },
    "message": "Please investigate this SSO issue as soon as possible. Several EU users are locked out.",
    "timestamp": "2026-07-15T09:35:00Z"
  },
  {
    "id": "comm_88305",
    "ticketId": "tkt_101b92c",
    "parentId": "comm_88301",
    "user": {
      "id": "usr_2011",
      "name": "Alice Agent",
      "email": "alice.agent@company.com",
      "role": "AGENT",
      "avatar": "AL"
    },
    "message": "I am on it. @Jane Doe, do we know if it affects VPN users only?",
    "timestamp": "2026-07-15T10:00:00Z"
  },
  {
    "id": "comm_88310",
    "ticketId": "tkt_101b92c",
    "parentId": "comm_88305",
    "user": {
      "id": "usr_5501",
      "name": "Jane Doe",
      "email": "jane.doe@company.com",
      "role": "EMPLOYEE",
      "avatar": "JD"
    },
    "message": "No, it seems to affect both VPN and non-VPN users. Primarily Google Workspace login.",
    "timestamp": "2026-07-15T10:10:00Z"
  }
]
```

### 5.3 `GET /api/tickets/{id}/activities`
```json
[
  {
    "id": "act_001",
    "actor": {
      "id": "usr_5501",
      "name": "Jane Doe",
      "email": "jane.doe@company.com",
      "role": "EMPLOYEE",
      "avatar": "JD"
    },
    "action": "TICKET_CREATED",
    "oldValue": null,
    "newValue": null,
    "createdAt": "2026-07-15T09:30:00Z"
  },
  {
    "id": "act_002",
    "actor": {
      "id": "system",
      "name": "System Engine",
      "email": "system@company.com",
      "role": "ADMIN",
      "avatar": "SY"
    },
    "action": "ASSIGNED",
    "oldValue": "Unassigned",
    "newValue": "Alice Agent",
    "createdAt": "2026-07-15T09:32:00Z"
  },
  {
    "id": "act_003",
    "actor": {
      "id": "usr_2011",
      "name": "Alice Agent",
      "email": "alice.agent@company.com",
      "role": "AGENT",
      "avatar": "AL"
    },
    "action": "STATUS_CHANGED",
    "oldValue": "OPEN",
    "newValue": "IN_PROGRESS",
    "createdAt": "2026-07-15T10:00:00Z"
  },
  {
    "id": "act_004",
    "actor": {
      "id": "usr_2011",
      "name": "Alice Agent",
      "email": "alice.agent@company.com",
      "role": "AGENT",
      "avatar": "AL"
    },
    "action": "COMMENT_ADDED",
    "oldValue": null,
    "newValue": "comm_88305",
    "createdAt": "2026-07-15T10:00:00Z"
  }
]
```

---

## 6. Validation Rules

| Field | Validation Constraint | Description / Failure Message |
| :--- | :--- | :--- |
| `title` / `subject` | Required, String, Min 5, Max 100 characters. | Cannot be empty or whitespace. |
| `description` | Required, String, Min 10, Max 2000 characters. | Detailed context is necessary for triage. |
| `category` | Required, string, must match predefined list. | Must be one of `Technical`, `SoftwareIssue`, `NetworkIssue`, `AccessRequest`, `Other`. |
| `priority` | Required, must match `Priority` enum values. | Must be one of `LOW`, `MEDIUM`, `HIGH`, `URGENT`. |
| `status` | Must match `Status` enum values. | Must be one of `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`. |
| `comment message` | Required, string, Min 1, Max 1000 characters. | Comment content cannot be blank. |
| `parentId` | Optional. If provided, must match valid `Comment.id` on target ticket. | Cannot link to a comment from a different ticket. |
| `attachment` | Optional, file size max 10MB. | Permitted extensions: `.png`, `.pdf`, `.jpg`, `.jpeg`. |

---

## 7. Pagination

The frontend supports paginated list retrieval mapping directly to Spring Boot's `Page<T>` representation.

### Query Parameters
- `page`: 0-indexed page offset (e.g. `page=0` is first page).
- `size`: Items count per request (default `10`).

### Paginated Payload Wrapper Structure
```json
{
  "content": [
    {
      "id": "tkt_101",
      "title": "Login issue with SSO",
      "status": "OPEN",
      "priority": "HIGH",
      "createdBy": "Jane Doe",
      "createdAt": "2026-07-15T09:30:00Z"
    }
  ],
  "page": 0,
  "size": 5,
  "totalElements": 128,
  "totalPages": 26
}
```

---

## 8. Sorting

Tickets table can be sorted dynamically by assigning sorting parameter syntax:
`sort=<fieldName>,<direction>`

### Supported Sorting Fields
1. `createdAt`: Order by registration timestamp (e.g., `sort=createdAt,desc`).
2. `updatedAt`: Order by latest modification (e.g., `sort=updatedAt,desc`).
3. `priority`: Order by severity level (e.g., `sort=priority,asc` resolves `LOW` → `URGENT`).
4. `status`: Order by lifecycle state (e.g., `sort=status,desc`).

---

## 9. Filtering

The global dashboard supports combinatoric filters. Filter keys are parsed directly as query params.

* **`status`**: Uppercase string matching one or more enums separated by commas (`?status=OPEN,IN_PROGRESS`).
* **`priority`**: Uppercase priority value (`?priority=HIGH`).
* **`assignee`**: String ID of target user. To show unassigned, pass `UNASSIGNED`. To show own tickets, pass `SELF`.
* **`search`**: Full-text keyword search that checks the ticket subject line and ID string fields.

---

## 10. Threaded Comments

Comments are returned as a **flat list** from the backend API.
```json
GET /api/tickets/{id}/comments -> returns [Comment_1, Comment_2, Comment_3...]
```

### Formatting Rules & Sequencing
- **Chronological Ordering**: The backend MUST return comments in **chronological order (oldest first)** based on `timestamp`. This ensures correct sequence preservation.
- **Nesting**: The `parentId` attribute maps the child nodes to their parent. The frontend executes a client-side recursive tree building logic using the `parentId` reference:
  - If `parentId === null`, it is rendered as a root-level comment.
  - If `parentId` points to a comment ID, it is rendered as a nested child node reply underneath that comment.
- **Deep nesting**: The frontend will indent replies based on depth.

---

## 11. Activity Timeline

Activities are stored as an audit trail. 
* **Timeline Order**: Returned **newest first** (reverse-chronological order) so the most recent changes sit at the top of the history feed.

### Valid Event Types (`action`)
1. `TICKET_CREATED`: Recorded upon ticket submission.
2. `STATUS_CHANGED`: Recorded when status changes (logs `oldValue` and `newValue`).
3. `PRIORITY_CHANGED`: Recorded when priority changes (logs `oldValue` and `newValue`).
4. `ASSIGNED`: Recorded when assigned to an agent (logs assignee names in `newValue`).
5. `COMMENT_ADDED`: Recorded when a user post a comment.
6. `TICKET_REOPENED`: Recorded if status shifts back to `OPEN`.
7. `TICKET_CLOSED`: Recorded when resolution is complete.

---

## 12. Error Response Format

To ensure global handler matching in Axios interceptors, the backend must return all REST error payloads in this exact JSON structure:

```json
{
  "timestamp": "2026-07-17T15:36:00.123Z",
  "status": 400,
  "message": "Validation failed: 'description' cannot be empty.",
  "path": "/api/tickets"
}
```

### Common Status Codes Expected
* `400 Bad Request`: Validation failure.
* `401 Unauthorized`: Missing or invalid Bearer JWT.
* `403 Forbidden`: Role does not have clearance to perform action.
* `404 Not Found`: Ticket, comment, or user ID does not exist.
* `500 Internal Server Error`: Server exception.

---

## 13. Frontend Expectations

The frontend layout design makes the following core assumptions about backend data representation:
1. **ISO-8601 UTC Format**: All date-time objects must be strings format `YYYY-MM-DDTHH:mm:ssZ` (e.g. `2026-07-17T10:06:03Z`).
2. **String IDs**: All unique identifiers (`id`, `ticketId`, `parentId`, `userId`) are strings. Do not expose raw numeric database auto-increment keys.
3. **Uppercase Enums**: Values for `Status` and `Priority` are handled in uppercase on the network boundary.
4. **Oldest First Comments**: Comment endpoints return chronological ascending order.
5. **Newest First Activities**: Activity list endpoints return chronological descending order.
6. **User Identity Wrapper**: The `User` object nested inside tickets or comments must always contain `id`, `name`, and `avatar` fields so that cards render details and avatars seamlessly.

---

## 14. Open Questions & Alignment Checklist

*Before implementation starts, the frontend and backend developers must align on the following details:*

- [ ] **Role & Route Guards**: Will the API return `403 Forbidden` if an `EMPLOYEE` tries to view `/api/tickets` without filtering by their own ID, or will the backend automatically force scoping based on the JWT context?
- [ ] **Real-time Synchronization**: Do we need to plan for WebSockets/SSE to sync new comments and activities dynamically on the Ticket Detail page, or is polling/refreshing on action sufficient?
- [ ] **Attachment Upload Strategy**: Will attachments be sent as `Multipart/Form-Data` directly to the `POST /api/tickets` endpoint, or should there be a separate file uploading service returning an asset URL?
- [ ] **User Initials / Avatar Generation**: Should the backend generate the `avatar` initial letters (e.g., `"JD"` for `"Jane Doe"`) and send it in the JSON, or is a full image URL preferred?
- [ ] **Mentions Dispatching**: When a user is tagged (e.g. `@Jane Doe`) inside a comment message, should the backend parse the string and send notification alerts (email/push) to the tagged user, or is that a future phase scope?
