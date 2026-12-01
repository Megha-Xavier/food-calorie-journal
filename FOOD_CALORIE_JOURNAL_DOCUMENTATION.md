# Food and Calorie Journal

## Complete Use Case, Workflow, API, and System Flow Documentation

**Document type:** Functional and technical workflow documentation  
**Application:** Food and Calorie Journal  
**Scope:** Frontend, FastAPI backend, JWT authentication, Ollama AI integration, and MongoDB  
**Code status:** Documentation only; no application code was changed.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Actors](#2-system-actors)
3. [Use Case Diagram](#3-use-case-diagram)
4. [Use Case Specifications](#4-use-case-specifications)
5. [Full System Architecture](#5-full-system-architecture)
6. [Complete Application Workflow](#6-complete-application-workflow)
7. [Detailed AI Food Analysis Workflow](#7-detailed-ai-food-analysis-workflow)
8. [API Integration and Detailed API Catalogue](#8-api-integration-and-detailed-api-catalogue)
9. [Authentication and Authorization Workflow](#9-authentication-and-authorization-workflow)
10. [Data Flow](#10-data-flow)
11. [Database Data Model](#11-database-data-model)
12. [Frontend State and Navigation](#12-frontend-state-and-navigation)
13. [Validation, Error, and Alternative Flows](#13-validation-error-and-alternative-flows)
14. [Expected Results](#14-expected-results)
15. [End-to-End Example](#15-end-to-end-example)

---

## 1. Project Overview

The Food and Calorie Journal is a web application that records food consumption and provides approximate nutritional information through an AI model hosted locally using Ollama.

The primary workflow consists of the following stages:

1. The user registers or logs in.
2. The application authenticates the user with JWT.
3. The user enters a natural-language food description.
4. The user selects Breakfast, Lunch, Dinner, or Snacks.
5. The frontend sends the description to the backend.
6. The backend sends the description to a locally hosted Ollama model.
7. Ollama estimates the food items and nutritional values.
8. The backend validates and calculates the estimates.
9. The frontend presents the results for review.
10. The user edits or removes incorrect items if necessary.
11. The user confirms the estimates.
12. The backend saves the confirmed entries in MongoDB.
13. The journal, summary, history, and dashboard are refreshed from the database.

The system has four primary components:

| Component | Responsibility |
|---|---|
| Next.js frontend | User interface, client-side state, navigation, API calls, and JWT storage |
| FastAPI backend | Authentication, validation, API routing, business logic, and database operations |
| Ollama | Local AI model responsible for nutritional estimation |
| MongoDB | Persistent storage for users, food entries, and goals |

---

## 2. System Actors

### 2.1 User

The user is the primary human actor. The user performs account registration and login, creates and manages food entries, reviews AI estimates, configures goals, and views reports.

### 2.2 Ollama AI Model

Ollama is an external supporting system used by the backend. It receives a food description and returns estimated structured nutritional data.

### 2.3 MongoDB

MongoDB is the persistent supporting system. It stores users, food entries, and nutrition goals. MongoDB operations are invoked only by the backend; the frontend does not connect directly to the database.

### 2.4 Authenticated API Consumer

An authenticated API consumer represents any frontend request that includes a valid JWT. Every protected API operation requires the `Authorization: Bearer <JWT>` header.

---

## 3. Use Case Diagram

### 3.1 Actor and Use Case Relationships

```mermaid
graph LR
    User((User))

    UCRegister[Register Account]
    UCLogin[Login]
    UCJournal[View Journal]
    UCAddManual[Add Food Manually]
    UCAddAI[Analyze Food with AI]
    UCReview[Review and Edit AI Estimate]
    UCConfirm[Confirm and Save Entry]
    UCUpdate[Update Food Entry]
    UCDelete[Delete Food Entry]
    UCGoals[Manage Nutrition Goals]
    UCHistory[View History]
    UCDashboard[View Dashboard]
    UCSummary[View Daily Summary]

    Ollama((Ollama AI))
    Database((MongoDB))

    User --> UCRegister
    User --> UCLogin
    User --> UCJournal
    User --> UCAddManual
    User --> UCAddAI
    User --> UCReview
    User --> UCConfirm
    User --> UCUpdate
    User --> UCDelete
    User --> UCGoals
    User --> UCHistory
    UCDashboard --> User
    UCSummary --> User

    UCAddAI --> Ollama
    UCReview --> UCConfirm
    UCRegister --> Database
    UCLogin --> Database
    UCJournal --> Database
    UCAddManual --> Database
    UCConfirm --> Database
    UCUpdate --> Database
    UCDelete --> Database
    UCGoals --> Database
    UCHistory --> Database
    UCDashboard --> Database
    UCSummary --> Database
```

### 3.2 Main Use Case Groups

```mermaid
flowchart TD
    A[User] --> B[Authentication]
    A --> C[Food Journal]
    A --> D[AI Nutritional Analysis]
    A --> E[Nutrition Goals]
    A --> F[History and Dashboard]

    B --> B1[Register]
    B --> B2[Login]
    B --> B3[Get Authenticated Profile]
    B --> B4[Logout]

    C --> C1[List Food Entries]
    C --> C2[Create Entry]
    C --> C3[Get Entry]
    C --> C4[Replace Entry]
    C --> C5[Patch Entry]
    C --> C6[Delete Entry]

    D --> D1[Enter Description]
    D --> D2[Select Meal Type]
    D --> D3[Analyze through Ollama]
    D --> D4[Review Estimates]
    D --> D5[Edit or Remove Items]
    D --> D6[Confirm and Save]

    E --> E1[View Goals]
    E --> E2[Set or Update Goals]

    F --> F1[Daily Summary]
    F --> F2[Date Range History]
    F --> F3[Calorie Trend]
    F --> F4[Macro Distribution]
    F --> F5[Goal Progress]
```

---

## 4. Use Case Specifications

## UC-01: Register

| Item | Specification |
|---|---|
| Use Case ID | UC-01 |
| Use Case Name | Register a New Account |
| Primary Actor | User |
| Supporting Actor | MongoDB |
| Precondition | The user does not have an account with the submitted email address. |
| Postcondition | An account is created and the user is logged in automatically. |

### Main Flow

1. The user opens the registration page.
2. The user enters name, email, password, and password confirmation.
3. The frontend checks that both password values match.
4. The frontend sends `POST /api/v1/auth/register` without a JWT.
5. The backend validates the registration payload.
6. The backend checks whether the email already exists.
7. The backend hashes the password.
8. The backend creates the user record in MongoDB.
9. The backend returns the public user details.
10. The frontend automatically invokes the login operation.
11. The backend creates a JWT.
12. The frontend stores the JWT and redirects the user to `/journal`.

### Alternative Flow

1. If the email already exists, the backend returns `409 Conflict`.
2. If the password confirmation does not match, the frontend displays an error.
3. If required fields are invalid, the backend returns `422 Unprocessable Entity`.
4. No account is created when validation or registration fails.

---

## UC-02: Login

| Item | Specification |
|---|---|
| Use Case ID | UC-02 |
| Use Case Name | Log in |
| Primary Actor | User |
| Supporting Actor | MongoDB |
| Precondition | The user has a registered account. |
| Postcondition | The frontend receives the JWT and authenticated user information. |

### Main Flow

1. The user opens the login page.
2. The user enters email and password.
3. The frontend sends `POST /api/v1/auth/login` without an existing JWT.
4. The backend finds the user by email.
5. The backend verifies the supplied password against the stored password hash.
6. The backend creates a JWT containing the user ID and expiration time.
7. The backend returns the access token and user information.
8. The frontend stores the access token in browser local storage.
9. The frontend updates authenticated state.
10. The frontend redirects the user to `/journal`.

### Alternative Flow

1. If the email or password is invalid, the backend returns `401 Unauthorized`.
2. The frontend displays the authentication error.
3. No JWT is generated or stored.

---

## UC-03: Restore an Existing Login

| Item | Specification |
|---|---|
| Use Case ID | UC-03 |
| Use Case Name | Restore Authenticated Session |
| Primary Actor | User |
| Precondition | A JWT is present in browser local storage. |
| Postcondition | The authenticated user context is restored or cleared. |

### Main Flow

1. The application loads its authentication provider.
2. The frontend checks browser local storage for a token.
3. If a token exists, the frontend calls `GET /api/v1/auth/me`.
4. The backend validates the JWT and resolves the current user.
5. The frontend restores the authenticated user in application state.

### Alternative Flow

1. If no token exists, the frontend finishes loading as unauthenticated.
2. If the token is invalid or expired, authentication loading returns no user.
3. Protected routes redirect the user to the login page.

---

## UC-04: Enter and Analyze Food

| Item | Specification |
|---|---|
| Use Case ID | UC-04 |
| Use Case Name | Enter Food Description and Analyze with Ollama |
| Primary Actor | User |
| Supporting Actors | Ollama AI, FastAPI backend |
| Precondition | The user is authenticated and the Journal page is open. |
| Postcondition | Nutritional estimates are displayed for review. Database data is not changed during analysis. |

### Main Flow

1. The user opens the AI food entry panel.
2. The user enters a description of at least three characters and no more than 300 characters.
3. The user selects one meal type:
   - Breakfast
   - Lunch
   - Dinner
   - Snacks
4. The frontend sends `POST /api/v1/ai/analyze`.
5. The backend validates the JWT.
6. The backend verifies that the user is authorized.
7. The backend applies the per-user AI request rate limit.
8. The backend sends the description to Ollama.
9. Ollama identifies distinct foods and estimates nutritional values.
10. Ollama returns structured JSON.
11. The backend validates the JSON against the AI response schema.
12. The backend rounds item values and calculates totals.
13. The backend returns items, totals, notes, model name, and approximate status.
14. The frontend switches to review mode.

### Alternative Flow

1. If the description is not food, the backend returns `422 Unprocessable Entity`.
2. If Ollama is unavailable, the backend returns `503 Service Unavailable`.
3. If Ollama times out, the backend returns `504 Gateway Timeout`.
4. If Ollama returns invalid data, the backend retries once and then returns `502 Bad Gateway`.
5. If the user exceeds the configured AI request limit, the backend returns `429 Too Many Requests`.
6. No database entry is created during these alternatives.

---

## UC-05: Review and Confirm AI Nutritional Data

| Item | Specification |
|---|---|
| Use Case ID | UC-05 |
| Use Case Name | Review, Confirm, and Save AI Estimates |
| Primary Actor | User |
| Supporting Actors | FastAPI backend, MongoDB |
| Precondition | Ollama analysis succeeded and one or more estimated items are displayed. |
| Postcondition | One or more food entries are created in MongoDB for the authenticated user. |

### Main Flow

1. The system displays every generated food item.
2. The user reviews food names and quantities.
3. The user reviews calories, protein, carbohydrates, and fats.
4. The user may edit the values.
5. The user may remove an item.
6. The frontend recalculates combined totals.
7. The user confirms by selecting Save to Journal.
8. The frontend sends `POST /api/v1/ai/confirm`.
9. The confirmation request contains meal type, entry date, and one to ten reviewed items.
10. The backend validates the JWT.
11. The backend validates all reviewed items.
12. The backend attaches the authenticated user ID.
13. The backend sets the source to `"ai"`.
14. The backend inserts the entries into MongoDB.
15. The backend returns the created entries.
16. The frontend refreshes the Journal page.
17. The frontend shows a success message containing the number of saved entries.

### Alternative Flow

1. If the user cancels, no confirmation request is sent and no entry is created.
2. If all items are removed, saving is disabled.
3. If one or more values are invalid, the frontend or backend rejects the request.
4. If database insertion fails, no successful save confirmation is displayed.

---

## UC-06: Manage Manual Food Entries

| Item | Specification |
|---|---|
| Use Case ID | UC-06 |
| Use Case Name | Create, View, Replace, Patch, or Delete Food Entries |
| Primary Actor | User |
| Supporting Actor | MongoDB |
| Precondition | The user is authenticated. |
| Postcondition | The user's food entries are created or changed as requested. |

### Main Flow

1. The user enters or selects food entry data.
2. The frontend sends the operation to the corresponding `/foods` endpoint.
3. The backend validates the JWT.
4. The backend validates the request body or query parameters.
5. The backend performs a query restricted to the authenticated user's ID.
6. The backend applies the requested create, read, update, or delete operation.
7. The backend returns the updated data or HTTP `204` for successful deletion.

### Alternative Flow

1. If an entry does not exist or is not owned by the user, the backend returns `404`.
2. If a PATCH request contains no fields, the backend returns `400`.
3. If a PUT payload omits required fields, the backend returns `422`.
4. If the JWT is missing or invalid, the backend returns `401`.

---

## UC-07: Manage Daily Nutrition Goals

| Item | Specification |
|---|---|
| Use Case ID | UC-07 |
| Use Case Name | View or Update Nutrition Goals |
| Primary Actor | User |
| Supporting Actor | MongoDB |
| Precondition | The user is authenticated. |
| Postcondition | Daily calorie and protein goals are stored or retrieved for the user. |

### Main Flow

1. The user opens the Goals page.
2. The frontend requests `GET /api/v1/goals`.
3. If goals exist, the backend returns them.
4. The user edits calorie and protein targets.
5. The frontend sends `PUT /api/v1/goals`.
6. The backend validates and stores the goals.
7. The frontend updates the displayed goal values.

### Alternative Flow

1. If goals have not been set, `GET /api/v1/goals` returns `404`.
2. The user can create goals through the PUT operation.

---

## UC-08: View Summary, History, and Dashboard

| Item | Specification |
|---|---|
| Use Case ID | UC-08 |
| Use Case Name | View Nutrition Reports |
| Primary Actor | User |
| Supporting Actor | MongoDB |
| Precondition | The user is authenticated and has food entries or goals. |
| Postcondition | The requested report is displayed. |

### Main Flow

1. The user opens Journal, History, or Dashboard.
2. The frontend sends the relevant date or date-range parameters.
3. The backend validates the JWT and parameters.
4. The backend queries MongoDB for entries belonging to the user.
5. The backend aggregates calories and macros.
6. The frontend renders summaries, tables, trends, macro splits, or goal progress.

### Alternative Flow

1. If no entries exist, totals may be zero or history may contain no rows.
2. If an invalid date range is submitted, the backend returns `400`.
3. If a requested range exceeds the configured limits, the backend rejects it.

---

## 5. Full System Architecture

```mermaid
flowchart LR
    U[User Browser]

    subgraph FE[Frontend - Next.js]
        UI[Journal UI]
        AUTH[Auth Provider]
        API[Shared API Service]
        LOCAL[Browser Local Storage]
    end

    subgraph BE[Backend - FastAPI]
        ROUTER[API Routers]
        SEC[JWT Security]
        SERV[Business Services]
        SCHEMA[Pydantic Validation]
    end

    O[Ollama - Local AI]
    M[(MongoDB)]

    U --> UI
    UI --> AUTH
    AUTH --> LOCAL
    UI --> API
    API -->|HTTPS or HTTP + Bearer JWT| ROUTER
    ROUTER --> SEC
    ROUTER --> SCHEMA
    ROUTER --> SERV
    SERV --> M
    SERV -->|POST /api/chat| O
    O -->|Structured JSON| SERV
    M -->|Documents and Aggregates| SERV
    SERV --> ROUTER
    ROUTER --> API
    API --> UI
    UI --> U
```

### Component Responsibilities

#### Frontend

- Renders login, registration, journal, goals, history, and dashboard pages.
- Stores JWT in browser local storage.
- Adds the Bearer token to protected API requests.
- Handles API timeouts and network errors.
- Clears invalid authentication state after `401 Unauthorized`.
- Shows loading, review, success, and error states.

#### Backend

- Starts MongoDB connection management.
- Enables CORS for the configured frontend.
- Routes requests to authentication, food, AI, summary, dashboard, goal, and health modules.
- Verifies JWT signatures and expiration.
- Converts request data into Pydantic models.
- Applies business rules and database access.
- Calls Ollama only for AI analysis.

#### Ollama

- Runs the configured local model.
- Receives the system prompt and the food description.
- Returns JSON according to the supplied response schema.
- Does not have direct access to MongoDB.
- Does not receive the user's JWT.

#### MongoDB

- Stores user data.
- Stores journal entries.
- Stores daily goals.
- Enforces indexes for email, user/date, and goal lookup.

---

## 6. Complete Application Workflow

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as FastAPI
    participant Auth as JWT Service
    participant DB as MongoDB
    participant Ollama as Ollama

    User->>FE: Open application
    FE->>FE: Check local JWT

    alt JWT exists
        FE->>API: GET /api/v1/auth/me
        API->>Auth: Validate JWT
        Auth-->>API: User ID or validation error
        API->>DB: Find user
        DB-->>API: User
        API-->>FE: Authenticated user
    else No JWT
        FE-->>User: Show login
    end

    User->>FE: Enter food description and meal type
    FE->>API: POST /api/v1/ai/analyze + JWT
    API->>Auth: Validate JWT
    Auth-->>API: Authenticated user ID
    API->>Ollama: Send description and JSON schema
    Ollama-->>API: Estimated nutrition JSON
    API->>API: Validate, round, and calculate totals
    API-->>FE: Items and totals
    FE-->>User: Display review screen

    User->>FE: Edit or remove items
    User->>FE: Confirm Save
    FE->>API: POST /api/v1/ai/confirm + JWT
    API->>Auth: Validate JWT
    Auth-->>API: Authenticated user ID
    API->>API: Validate items and ownership
    API->>DB: Insert food entries
    DB-->>API: Inserted IDs
    API-->>FE: Saved entries
    FE->>API: Reload journal and summary
    API->>DB: Read user entries
    DB-->>API: Entries and totals
    API-->>FE: Updated journal data
    FE-->>User: Display updated journal
```

### 6.1 Login to Journal Flow

1. The user starts in the application root or login state.
2. `AuthProvider` determines whether a token exists.
3. If a token exists, it calls `/auth/me`.
4. If the profile request succeeds, the user context is restored.
5. The user is permitted to open protected routes.
6. The Journal page loads food entries for the selected date.
7. The Journal page loads the selected date's summary.
8. The UI waits until both requests finish before displaying complete state.

### 6.2 Journal Loading Flow

1. The frontend identifies the currently selected date.
2. The frontend calls `GET /api/v1/foods` with:
   - `entry_date`
   - `limit`
   - optionally `page`
3. The frontend simultaneously calls `GET /api/v1/summary`.
4. Both requests include the JWT.
5. The backend validates the user and loads only that user's entries.
6. The frontend displays entries and daily totals.
7. Changing the date or refresh state reloads both requests.

---

## 7. Detailed AI Food Analysis Workflow

```mermaid
flowchart TD
    A[User enters food description] --> B[User selects meal type]
    B --> C[Frontend validates description length]
    C -->|Invalid| C1[Show validation error]
    C -->|Valid| D[POST /api/v1/ai/analyze]
    D --> E[Backend reads Bearer JWT]
    E --> F{JWT valid?}
    F -->|No| G[Return 401 Unauthorized]
    F -->|Yes| H[Find authenticated user]
    H --> I{User rate limit exceeded?}
    I -->|Yes| J[Return 429]
    I -->|No| K[Prepare Ollama chat request]
    K --> L[POST Ollama /api/chat]
    L --> M{Ollama available?}
    M -->|No| N[Return 503]
    M -->|Timeout| O[Return 504]
    M -->|Yes| P[Receive Ollama JSON]
    P --> Q{Valid and is_food true?}
    Q -->|No| R[Return 422 or 502]
    Q -->|Yes| S[Validate items]
    S --> T[Round values]
    T --> U[Calculate total calories, protein, carbs, fats]
    U --> V[Return AI analysis response]
    V --> W[Frontend shows review screen]
    W --> X{User edits or removes items?}
    X -->|Yes| Y[Update local reviewed rows]
    X -->|No| Z[Keep generated rows]
    Y --> AA{All items removed?}
    AA -->|Yes| AB[Disable Save]
    AA -->|No| AC[Recalculate totals]
    Z --> AC
    AC --> AD[User selects Save]
    AD --> AE[POST /api/v1/ai/confirm]
    AE --> AF[Validate JWT and payload]
    AF -->|Invalid| AG[Return 400 or 422]
    AF -->|Valid| AH[Add user_id and source ai]
    AH --> AI[Insert entries into MongoDB]
    AI --> AJ{Insert successful?}
    AJ -->|No| AK[Return database error]
    AJ -->|Yes| AL[Return saved entries]
    AL --> AM[Refresh journal and summary]
    AM --> AN[Display saved entry confirmation]
```

### 7.1 Ollama Request Details

The backend sends the following logical request to Ollama:

| Field | Value |
|---|---|
| Endpoint | `POST http://localhost:11434/api/chat` |
| Model | Configured Ollama model, for example `llama3.2:3b` |
| Stream | `false` |
| Format | JSON schema for AI response |
| Temperature | `0` |
| System role | Nutrition estimation instructions |
| User role | Food description prefixed as `Food description:` |

The system instructions require:

- One item per distinct food.
- Whole-quantity nutrition values.
- Calories in kcal.
- Protein, carbohydrates, and fats in grams.
- Approximate values.
- A short assumptions note.
- JSON-only output.

### 7.2 Ollama Result Processing

For each AI item, the backend validates:

- `food_name`: 1–100 characters
- `quantity`: 1–50 characters
- `calories`: 0–10,000
- `protein`: 0–1,000 grams
- `carbs`: 0–1,000 grams
- `fats`: 0–1,000 grams

The backend:

1. Converts values to application objects.
2. Rounds each nutritional value to one decimal place.
3. Adds calorie, protein, carbohydrate, and fat totals.
4. Rounds the totals to one decimal place.
5. Marks the result as approximate.
6. Returns the model name.

### 7.3 User Review State

During review, the estimates exist only in frontend state.

The user may:

- Edit food name.
- Edit quantity.
- Edit calories.
- Edit protein.
- Edit carbohydrates.
- Edit fats.
- Remove one or more items.
- Cancel the review.
- Confirm and save remaining items.

Removing or editing items in this state does not modify MongoDB.

---

## 8. API Integration and Detailed API Catalogue

All protected API calls use the JWT. `GET /api/v1/health`, registration, login, and API root operations do not require the normal protected-route JWT.

The shared frontend API service:

- Reads `NEXT_PUBLIC_API_BASE_URL`.
- Builds URLs and query parameters.
- Adds `Accept: application/json`.
- Adds `Content-Type: application/json` for JSON bodies.
- Adds `Authorization: Bearer <JWT>` for authenticated requests.
- Uses a 15-second default timeout.
- Uses a 130-second timeout for AI analysis.
- Parses JSON response bodies.
- Converts backend errors into `ApiError`.
- Clears the JWT and triggers logout handling for `401`.

### 8.1 Authentication APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Not required | Create a user account |
| POST | `/api/v1/auth/login` | Not required | Verify credentials and obtain JWT |
| GET | `/api/v1/auth/me` | Required | Get the current authenticated user |

### 8.2 AI APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/v1/ai/analyze` | Required | Send a description to Ollama for analysis |
| POST | `/api/v1/ai/confirm` | Required | Save reviewed and confirmed AI items |

#### Analyze API

**Request**

```json
{
  "description": "2 idli and 1 bowl sambar"
}
```

**Success Response**

```json
{
  "items": [
    {
      "food_name": "Idli",
      "quantity": "2 pieces",
      "calories": 120,
      "protein": 4,
      "carbs": 24,
      "fats": 1
    }
  ],
  "totals": {
    "calories": 120,
    "protein": 4,
    "carbs": 24,
    "fats": 1
  },
  "notes": "Nutritional values are approximate.",
  "model": "llama3.2:3b",
  "approximate": true
}
```

#### Confirm API

**Request**

```json
{
  "meal_type": "breakfast",
  "entry_date": "2026-11-23",
  "items": [
    {
      "food_name": "Idli",
      "quantity": "2 pieces",
      "calories": 120,
      "protein": 4,
      "carbs": 24,
      "fats": 1
    }
  ]
}
```

**Success Status:** `201 Created`

### 8.3 Food APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/foods` | Create a manual food entry |
| GET | `/api/v1/foods` | List entries with optional date and meal filters |
| GET | `/api/v1/foods/{entry_id}` | Get one entry |
| PUT | `/api/v1/foods/{entry_id}` | Replace all required entry fields |
| PATCH | `/api/v1/foods/{entry_id}` | Update provided entry fields |
| DELETE | `/api/v1/foods/{entry_id}` | Delete an entry |

All food APIs require a valid JWT and only accept entries owned by the authenticated user.

### 8.4 Summary and History APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/summary?entry_date=<date>` | Get daily totals |
| GET | `/api/v1/history` | Get history by optional date range |

History supports `start_date`, `end_date`, and `limit`.

### 8.5 Dashboard APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/dashboard/trend` | Get calorie trend |
| GET | `/api/v1/dashboard/macros` | Get macro distribution |
| GET | `/api/v1/dashboard/goal-progress` | Get goal and average progress |

Dashboard APIs require an end date and may receive a day count of 1–90.

### 8.6 Goal APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/goals` | Get current nutrition goals |
| PUT | `/api/v1/goals` | Create or replace nutrition goals |

### 8.7 Health and Root APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/v1/health` | Not required | Check API and MongoDB connectivity |
| GET | `/` | Not required | Confirm API availability |

---

## 9. Authentication and Authorization Workflow

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as FastAPI
    participant JWT as JWT Security
    participant DB as MongoDB

    User->>FE: Submit login credentials
    FE->>API: POST /api/v1/auth/login
    API->>DB: Find user by email
    DB-->>API: User and password hash
    API->>JWT: Verify password and create JWT
    JWT-->>API: Signed access token
    API-->>FE: access_token and user
    FE->>FE: Store token in localStorage

    FE->>API: Protected API request with Bearer token
    API->>JWT: Decode and verify token
    JWT-->>API: Subject user ID or error
    API->>DB: Find user by subject ID
    DB-->>API: Authenticated user
    API->>API: Perform authorized operation
    API-->>FE: Response
```

### 9.1 JWT Structure

A login JWT contains:

- `sub`: The user's MongoDB ObjectId as a string.
- `exp`: Token expiration time.

The token is signed using the configured secret key and signing algorithm.

### 9.2 Password Security

- User passwords are hashed using bcrypt.
- Plain-text passwords are not stored.
- Login compares the submitted password with the stored hash.

### 9.3 Protected Request Security

For every protected request:

1. FastAPI reads the bearer credential.
2. The JWT signature is validated.
3. The token expiration is checked.
4. The subject user ID is extracted.
5. The matching user is loaded from MongoDB.
6. The user ID is passed to the service or router.

### 9.4 Ownership Enforcement

MongoDB operations use the authenticated user ID as an ownership filter.

Examples:

- Food listing filters `user_id`.
- Food retrieval filters `_id` and `user_id`.
- Food replacement filters `_id` and `user_id`.
- Food deletion filters `_id` and `user_id`.
- AI entries store `user_id`.
- Summary and dashboard calculations use `user_id`.
- Goal operations use `user_id`.

This prevents one authenticated user from accessing or modifying another user's records through normal API operations.

### 9.5 Unauthorized Response Behavior

If the JWT is missing or invalid:

1. The backend returns `401 Unauthorized`.
2. The error contains the bearer authentication detail.
3. The frontend clears the JWT.
4. The application sets authenticated user state to `null`.
5. The user is redirected to the login page.

---

## 10. Data Flow

```mermaid
flowchart LR
    U[User] -->|Food description and meal type| FE[Frontend]
    FE -->|POST /ai/analyze + JWT| BE[FastAPI Backend]
    BE -->|Validate JWT| JWT[JWT Security]
    JWT -->|User identity| BE
    BE -->|Food description and JSON schema| AI[Ollama]
    AI -->|Estimated nutrition JSON| BE
    BE -->|Validated analysis and totals| FE
    FE -->|Display for review| U
    U -->|Edit, remove, or confirm| FE
    FE -->|POST /ai/confirm + JWT| BE
    BE -->|Validate and add user ownership| DB[(MongoDB)]
    DB -->|Saved entries and IDs| BE
    BE -->|Saved response| FE
    FE -->|Reload journal and summary| BE
    BE -->|User-filtered queries| DB
    DB -->|Entries and aggregates| BE
    BE -->|Journal data| FE
    FE -->|Updated UI| U
```

### 10.1 Frontend-to-Backend Data

The frontend sends:

- Login credentials.
- Food descriptions.
- Meal type.
- Journal date.
- Pagination and filtering values.
- Confirmed AI items.
- Manual food entry fields.
- Goal values.

The frontend attaches JWTs to protected requests.

### 10.2 Backend-to-Ollama Data

The backend sends:

- System instructions.
- The food description.
- JSON response schema.
- Model configuration.
- Request timeout settings.

The backend does not send database credentials or JWT credentials to Ollama.

### 10.3 Ollama-to-Backend Data

Ollama returns:

- `is_food`
- Food items
- Quantities
- Calories
- Protein
- Carbohydrates
- Fats
- Notes

The backend validates this content before returning it to the frontend.

### 10.4 Backend-to-MongoDB Data

AI-confirmed data is stored with:

- `food_name`
- `meal_type`
- `quantity`
- `calories`
- `protein`
- `carbs`
- `fats`
- `entry_date`
- `user_id`
- `source`
- `created_at`
- `updated_at`

AI analysis results are not written to MongoDB until the user confirms and saves them.

---

## 11. Database Data Model

```mermaid
erDiagram
    USERS {
        ObjectId _id PK
        string name
        string email UK
        string hashed_password
        datetime created_at
    }

    FOOD_ENTRIES {
        ObjectId _id PK
        string user_id FK
        string food_name
        string meal_type
        string quantity
        float calories
        float protein
        float carbs
        float fats
        string entry_date
        string source
        datetime created_at
        datetime updated_at
    }

    GOALS {
        ObjectId _id PK
        string user_id FK
        float daily_calories
        float daily_protein
        datetime created_at
        datetime updated_at
    }

    USERS ||--o{ FOOD_ENTRIES : owns
    USERS ||--o| GOALS : defines
```

### 11.1 Collection Indexes

| Collection | Index | Purpose |
|---|---|---|
| `users` | Unique `email` | Prevent duplicate accounts |
| `food_entries` | Compound `user_id`, `entry_date` | Efficient user/date queries |
| `goals` | Unique `user_id` | One goals document per user |

### 11.2 Entry Source

Food entries may have one of these sources:

| Source | Meaning |
|---|---|
| `manual` | Created through the normal food entry operation |
| `ai` | Created through AI analysis confirmation |

---

## 12. Frontend State and Navigation

### 12.1 Authentication State

`AuthProvider` manages:

- `user`
- `loading`
- Login operation
- Registration operation
- Logout operation
- Unauthorized handler

The frontend stores only the JWT. It obtains current user details from `/auth/me` or the login response.

### 12.2 Protected Routes

Protected route components prevent unauthenticated users from viewing protected pages.

If:

- Authentication loading is in progress, the UI displays loading.
- No authenticated user exists, the route redirects to login.
- An authenticated user exists, the requested page is rendered.

### 12.3 Journal State

The Journal page maintains:

- Selected date
- Food entries
- Daily summary
- Loading status
- Error message
- Success message
- Form state
- AI review panel state
- Refresh state

### 12.4 AI Review State

The AI panel maintains:

- Food description
- Selected meal type
- Selected entry date
- Analysis progress
- Estimated rows
- Nutritional notes
- Saving status
- Validation and API errors

The review state is separate from the saved journal state.

---

## 13. Validation, Error, and Alternative Flows

### 13.1 HTTP Status Codes

| Status | Meaning | System Response |
|---|---|---|
| `200` | Successful request | Return requested data |
| `201` | Resource created | Return created account or food entries |
| `204` | Successful deletion | Return no response body |
| `400` | Invalid operation or parameter | Display backend validation message |
| `401` | Missing or invalid authentication | Clear JWT and redirect to login |
| `404` | Resource not found | Display not-found message |
| `409` | Duplicate account data | Display conflict message |
| `422` | Payload or food validation failure | Display validation detail |
| `429` | AI rate limit exceeded | Ask the user to retry later |
| `502` | Invalid Ollama response | Ask the user to retry analysis |
| `503` | Ollama unavailable | Ask the user to start or check Ollama |
| `504` | Ollama timeout | Ask the user to retry |

### 13.2 Frontend Timeout Behavior

- Standard API requests use a default timeout of 15 seconds.
- AI analysis requests use a timeout of 130 seconds.
- A timeout produces a request-timed-out API error.
- Network errors produce a cannot-reach-server API error.

### 13.3 AI Invalid-Text Flow

If the description does not represent food or drink:

1. Ollama sets `is_food` to `false`.
2. Ollama returns no items.
3. The backend returns a not-food error.
4. The frontend keeps the user on the description step.
5. No database operation occurs.

### 13.4 Database Ownership Failure

If an entry ID is invalid or belongs to another user:

1. The backend finds no matching entry.
2. The backend returns `404 Not Found`.
3. The frontend displays an appropriate error.
4. No unauthorized data is returned or changed.

---

## 14. Expected Results

### 14.1 Login Result

The user receives:

- An access token.
- A user ID.
- Name.
- Email.
- Redirect to the Journal page.

### 14.2 AI Analysis Result

The review screen shows:

- Food item names.
- Quantities.
- Calories in kcal.
- Protein in grams.
- Carbohydrates in grams.
- Fats in grams.
- Total nutrition values.
- AI assumptions or notes.
- Warning that the estimates are approximate.

### 14.3 Confirmation Result

After confirmation:

- Each item becomes a separate database entry.
- The selected meal type is applied to every item.
- The selected date is applied to every item.
- The entries have source `"ai"`.
- The entries are associated with the authenticated user.
- The Journal and summary are updated.

### 14.4 Dashboard Result

Dashboard and report views may show:

- Average calories per day.
- Average protein per day.
- Days logged.
- Calorie goal status.
- Protein goal status.
- Calorie trend.
- Macro split.
- Historical daily totals.

---

## 15. End-to-End Example

### Scenario

The user enters `2 idli and 1 bowl sambar` for Breakfast on 23 November 2026.

### Step 1: Authentication

1. The user has logged in.
2. The frontend obtains and stores a JWT.
3. The frontend includes it in every API request.

### Step 2: Analysis Request

The frontend sends:

```http
POST /api/v1/ai/analyze
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "description": "2 idli and 1 bowl sambar"
}
```

### Step 3: Ollama Analysis

The backend sends the description to Ollama. Ollama estimates separate items for idli and sambar.

### Step 4: Review

The frontend displays the items and totals. The user reviews and may adjust values.

### Step 5: Confirmation

The frontend sends:

```http
POST /api/v1/ai/confirm
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "meal_type": "breakfast",
  "entry_date": "2026-11-23",
  "items": [
    {
      "food_name": "Idli",
      "quantity": "2 pieces",
      "calories": 120,
      "protein": 4,
      "carbs": 24,
      "fats": 1
    },
    {
      "food_name": "Sambar",
      "quantity": "1 bowl",
      "calories": 180,
      "protein": 8,
      "carbs": 24,
      "fats": 6
    }
  ]
}
```

### Step 6: Database Storage

The backend:

1. Validates the JWT.
2. Validates the payload.
3. Gets the authenticated user's ID.
4. Creates two MongoDB documents.
5. Sets `source` to `"ai"`.
6. Inserts the documents.
7. Returns the created entries.

### Step 7: Frontend Refresh

The frontend:

1. Displays a success message.
2. Reloads the selected-date food entries.
3. Reloads the daily summary.
4. Displays the Breakfast entries and updated totals.

---

## Document Conclusion

The application follows a secure, service-separated workflow:

```text
User
  -> Frontend
  -> JWT-protected FastAPI API
  -> Ollama for approximate analysis
  -> User review and confirmation
  -> MongoDB persistence
  -> Refreshed journal, summary, history, and dashboard
```

AI-generated estimates are not persisted until the authenticated user explicitly confirms the reviewed data.
