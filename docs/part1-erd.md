# Part 1 - Musicana ERD

```mermaid
erDiagram
    MUSICIAN {
        int musician_id PK
        string name
        string street
        string city
        string phone_number
    }
    INSTRUMENT {
        string instrument_name PK
        string musical_key
    }
    ALBUM {
        int album_id PK
        string title UK
        date copyright_date
        int producer_id FK
    }
    SONG {
        string title PK
        string author
        int album_id FK
    }
    MUSICIAN ||--o{ ALBUM : produces
    ALBUM ||--|{ SONG : contains
    MUSICIAN }o--o{ INSTRUMENT : plays
    MUSICIAN }o--|{ SONG : performs
```

Notes: a song belongs to one album only, each album has one producer, and every song must have at least one musician performing it.
