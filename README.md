 Shortly – URL Shortener

A full-stack URL Shortener application built with **React, Node.js, Express.js, MongoDB, Redis, RabbitMQ, and Docker**.

Shortly allows users to create short URLs from long links, manage their shortened URLs, and track link clicks. The application uses Redis for caching and RabbitMQ for asynchronous click analytics.

 Features

 URL Shortening: Convert long URLs into short, shareable links.
 User Authentication: Signup and login with JWT-based authentication.
 Personal URL Management: View and manage your shortened URLs.
 Delete URLs: Delete your previously created shortened links.
 URL Expiration: Set an expiration period for shortened URLs.
 Redis Caching: Cache URL data to improve redirect performance.
 Click Analytics: Process click events asynchronously using RabbitMQ and a background worker.
 Rate Limiting: Protect API endpoints against excessive requests.
 Dockerized Architecture: Run backend services using Docker Compose.
 Nginx Reverse Proxy: Route incoming requests to the backend.

 Tech Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Caching | Redis |
| Message Broker | RabbitMQ |
| Authentication | JWT |
| Reverse Proxy | Nginx |
| Containerization | Docker, Docker Compose |
| API Testing | Thunder Client |

 Architecture

The application uses the following components:

1. React Frontend: Provides the user interface for authentication and URL management.
2. Express Backend: Handles authentication, URL creation, deletion, and redirects.
3. MongoDB: Stores users and shortened URL records.
4. Redis: Caches URL information to speed up redirects.
5. RabbitMQ: Receives click events for asynchronous processing.
6. Background Worker: Consumes click events and stores analytics data.
7. Nginx: Acts as a reverse proxy for backend requests.

 Project Structure

```text
Url_Shortner/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── workers/
│   ├── server.js
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── Services1/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── nginx/
│
├── docker-compose.yml
├── .gitignore
└── README.md
```



 Getting Started

 Prerequisites

Install the following tools:

- Node.js and npm
- Docker Desktop
- Git

 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

```bash
cd YOUR_REPOSITORY
```

 2. Configure environment variables

Create the required environment files using the variable names expected by your backend configuration and Docker Compose file.

Do not commit real credentials or secret values.

 3. Start backend services

From the project root, run:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

View backend logs:

```bash
docker compose logs -f backend
```

The backend is accessed through the Nginx reverse proxy:

```text
http://localhost:8080
```

 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite development URL shown in your terminal, usually:

```text
http://localhost:5173
```

 API Endpoints

The following endpoints are available through the backend API.

 Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get authenticated user |

 URL Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/shorten` | Create a shortened URL |
| GET | `/api/my-urls` | Get the authenticated user's URLs |
| DELETE | `/api/:shortCode` | Delete a shortened URL |
| GET | `/:shortCode` | Redirect to the original URL |

Protected endpoints require a JWT access token:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

 Learning Outcomes

This project helped me practice:

- Building REST APIs with Node.js and Express.
- Implementing JWT authentication.
- Working with MongoDB and Mongoose.
- Implementing Redis caching.
- Building asynchronous workflows with RabbitMQ.
- Creating background workers.
- Configuring Nginx reverse proxy.
- Containerizing applications with Docker Compose.
- Connecting a React frontend to a backend API.

 Future Improvements

- More detailed click analytics.
- QR code generation.
- Custom short URLs.
- Production deployment.
- Improved monitoring and logging.

 Author

Yahiya Akram

GitHub: [Your GitHub Profile](https://github.com/YOUR_USERNAME)

---

If you find this project useful, feel free to star the repository!

 Application Screenshots

 Homepage
![Shortly Homepage](screenshots/homepage.png)

Login Page
![Login Page](screenshots/login.png)

 Signup Page
![Signup Page](screenshots/signup.png)


 code
![code](screenshots/code.png)