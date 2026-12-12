# Modelo de dados · Clínica

- **1×N**: `specialties` → `doctors` (`doctors.specialty_id`)
- **1×N**: `users` → `appointments` e `doctors` → `appointments`
- **N×N**: `users` ↔ `doctors` pela pivô **`user_doctors`** (Model `UserDoctorModel`). A sala do chat é o médico: só entra quem tem essa relação.
- **Imagem**: `doctors.photo` (nome do arquivo gravado em `storage/doctors`, no volume `doctors-storage-volume`)
- `messages`: mensagens do chat, gravadas pelo `SaveMessageJob`

```mermaid
erDiagram
    users ||--o{ appointments : "marca (1×N)"
    doctors ||--o{ appointments : "atende (1×N)"
    specialties ||--o{ doctors : "agrupa (1×N)"
    users ||--o{ user_doctors : "acompanha"
    doctors ||--o{ user_doctors : "é acompanhado"
    doctors ||--o{ messages : "sala do chat"
    users ||--o{ messages : "escreve"

    users {
        int id PK
        varchar name
        varchar email UK
        text password "bcrypt, nunca sai na API"
    }
    specialties {
        int id PK
        varchar name UK
        text description
    }
    doctors {
        int id PK
        int specialty_id FK
        varchar name
        varchar crm UK
        text bio
        text photo "IMAGEM (upload)"
    }
    user_doctors {
        int user_id PK,FK
        int doctor_id PK,FK
    }
    appointments {
        int id PK
        int user_id FK
        int doctor_id FK
        timestamptz scheduled_at
        text notes
    }
    messages {
        int id PK
        int doctor_id FK "sala"
        int user_id FK
        text text
        timestamptz sent_at
    }
```
