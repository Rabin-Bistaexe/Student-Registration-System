
# Student Registration System

A full-stack Student Registration System built using HTML, CSS, JavaScript, Node.js, Express.js, and PostgreSQL. The application allows users to register students, manage records, search, sort, and export student data.

## Features

- Student registration with form validation
- Add, edit, and delete student records
- PostgreSQL database integration
- Search students by name or email
- Sort records by name and student ID
- Pagination for student records
- Dashboard statistics
- Export student records to CSV
- Client-side and server-side validation
- Duplicate email prevention
- Toast notifications and confirmation modal
- Loading states and error handling
- Responsive user interface

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- PostgreSQL

**Tools**
- VS Code
- pgAdmin
- Git and GitHub

## Project Structure

```text
Student-Registration-System/
│
├── config/
│   └── db.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd Student-Registration-System
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
DB_USER=your_postgres_username
DB_HOST=localhost
DB_NAME=your_database_name
DB_PASSWORD=your_database_password
DB_PORT=5432
PORT=3000
```

### 5. Set up PostgreSQL

Create a PostgreSQL database and a `students` table:

```sql
CREATE TABLE students (
    student_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL
);
```

### 6. Start the application

```bash
npm start
```

If your project uses nodemon:

```bash
npx nodemon server.js
```

Open your browser and visit:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/test-db` | Test database connection |
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Retrieve students |
| PUT | `/api/students/:id` | Update student details |
| DELETE | `/api/students/:id` | Delete a student |

## Learning Outcomes

Through this project, I practiced:

- Building RESTful APIs using Express.js
- Connecting Node.js with PostgreSQL
- Performing CRUD operations
- Implementing frontend and backend validation
- Handling API errors and asynchronous operations
- Managing and displaying database records
- Working with Git and GitHub

## Author

**Rabin Bista**

GitHub: [Rabin-Bistaexe](https://github.com/Rabin-Bistaexe)
