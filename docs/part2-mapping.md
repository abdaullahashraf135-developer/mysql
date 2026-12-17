# Part 2 - ERD Mapping

The relationship is **one User to many Products**, so the foreign key goes in the `Products` table.

```sql
CREATE TABLE Users (
  id INT PRIMARY KEY,
  firstName VARCHAR(50),
  lastName VARCHAR(50),
  userName VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  role VARCHAR(50),
  password VARCHAR(255)
);

CREATE TABLE Products (
  id INT PRIMARY KEY,
  name VARCHAR(100),
  stock INT,
  price DECIMAL(10,2),
  isDeleted BOOLEAN,
  user_id INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES Users(id)
);
```

`phone` in the diagram is double-lined, so it can be treated as a multi-valued attribute. If more than one phone number is needed for a user, use a separate table:

```sql
CREATE TABLE UserPhones (
  user_id INT,
  phone VARCHAR(20),
  PRIMARY KEY (user_id, phone),
  FOREIGN KEY (user_id) REFERENCES Users(id)
);
```
