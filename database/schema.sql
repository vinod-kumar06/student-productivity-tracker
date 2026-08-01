CREATE DATABASE IF NOT EXISTS student_productivity_tracker;
USE student_productivity_tracker;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    deadline DATE,
    priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
    status ENUM('COMPLETED', 'PENDING') NOT NULL DEFAULT 'PENDING',
    completed_at DATETIME,
    user_id BIGINT NOT NULL,
    CONSTRAINT fk_tasks_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);
