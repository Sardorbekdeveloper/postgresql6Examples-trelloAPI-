# ER Diagram — Trello-like Backend API

```mermaid
erDiagram
    users {
        int id PK
        varchar name
        varchar email UK
        varchar password
        timestamp created_at
        timestamp updated_at
    }

    boards {
        int id PK
        varchar title
        text description
        int user_id FK
        timestamp created_at
        timestamp updated_at
    }

    lists {
        int id PK
        varchar title
        int board_id FK
        timestamp created_at
        timestamp updated_at
    }

    tasks {
        int id PK
        varchar title
        text description
        task_status status
        int list_id FK
        timestamp completed_at
        timestamp created_at
        timestamp updated_at
    }

    users ||--o{ boards : "owns"
    boards ||--o{ lists : "contains"
    lists ||--o{ tasks : "contains"
```

## Relationship Notes

| Relationship         | Type        | Cascade   |
|----------------------|-------------|-----------|
| users → boards       | One-to-Many | ON DELETE CASCADE |
| boards → lists       | One-to-Many | ON DELETE CASCADE |
| lists → tasks        | One-to-Many | ON DELETE CASCADE |

## ENUM: task_status

| Value       |
|-------------|
| Pending     |
| In Progress |
| Done        |

## Trigger Behaviour

| Event                             | Result                          |
|-----------------------------------|---------------------------------|
| Task status changes TO "Done"     | `completed_at` = CURRENT_TIMESTAMP |
| Task status changes FROM "Done"   | `completed_at` = NULL           |
| Any row is updated                | `updated_at` = CURRENT_TIMESTAMP |
