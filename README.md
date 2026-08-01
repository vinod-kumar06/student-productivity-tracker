# Student Productivity Tracker

A complete full-stack web app for students to manage tasks, use a Pomodoro timer, and track daily productivity.

## Project Folder Structure

```text
student-productivity-tracker/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/studentproductivity/tracker/
│       │   ├── StudentProductivityTrackerApplication.java
│       │   ├── config/AppConfig.java
│       │   ├── controller/AuthController.java
│       │   ├── controller/TaskController.java
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   └── service/
│       └── resources/application.properties
├── frontend/
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── css/styles.css
│   └── js/
│       ├── auth.js
│       └── dashboard.js
└── database/
    └── schema.sql
```

## Backend APIs

- `POST /register`
- `POST /login`
- `GET /tasks`
- `POST /tasks`
- `PUT /tasks/{id}`
- `DELETE /tasks/{id}`
- `GET /analytics`

Task and analytics requests use the `X-User-Id` header after login.

## Run Instructions

1. Install Java 17, Maven, and MySQL.
2. Open MySQL and run `database/schema.sql`.
3. Edit `backend/src/main/resources/application.properties` and set your MySQL username and password.
4. Start the backend:

```bash
cd backend
mvn spring-boot:run
```

5. Open `frontend/register.html` in a browser.
6. Register a user, then add tasks from the dashboard.

The frontend expects the backend at `http://localhost:8080`.

## Notes

- Passwords are hashed with BCrypt before storing in MySQL.
- The frontend uses plain HTML, CSS, and vanilla JavaScript.
- The bar chart is built with JavaScript and CSS, with no external chart library.
