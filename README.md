# 🧠 BrainMesh

> AI-powered multi-agent platform built with a scalable microservices architecture.

BrainMesh is an AI platform that combines multiple specialized AI agents with a microservices-based backend. It provides intelligent conversational experiences, document processing, RAG capabilities, coding assistance, web search, image generation, PDF/PPT generation, authentication, and billing.

---

## 🚀 Features

- 🤖 Multi-Agent AI Architecture
- 💬 AI-powered conversational chat
- 🧠 RAG-based knowledge retrieval
- 💻 AI Coding Agent
- 🔎 Web Search Agent
- 👁️ Vision capabilities
- 📄 PDF generation and processing
- 📊 PowerPoint generation
- 🖼️ AI image generation
- 📁 File upload and processing
- 🔐 Authentication & session management
- 💳 Razorpay billing integration
- ⚡ Redis-based session/memory management
- 🗄️ MongoDB database
- 🐳 Dockerized microservices
- 🌐 API Gateway architecture
- 🔄 Independent backend services
- 📦 Scalable service-oriented architecture

---

# 🏗️ Architecture

BrainMesh follows a microservices architecture where individual backend responsibilities are separated into independent services.

```text
                         ┌─────────────────────┐
                         │      Frontend       │
                         │   React / Vite      │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    API Gateway      │
                         │      Port 8000       │
                         └──────────┬──────────┘
                                    │
             ┌──────────────────────┼──────────────────────┐
             │                      │                      │
             ▼                      ▼                      ▼
      ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
      │    Auth     │       │    Chat     │       │    Agent    │
      │   :8001     │       │   :8002     │       │   :8003     │
      └─────────────┘       └─────────────┘       └──────┬──────┘
                                                          │
                                                          ▼
                                               ┌──────────────────┐
                                               │   AI Providers   │
                                               │ Groq / Google /  │
                                               │ OpenRouter etc.  │
                                               └──────────────────┘

                         ┌─────────────────────┐
                         │      Billing        │
                         │      :8004          │
                         └─────────────────────┘

                         ┌─────────────────────┐
                         │       Redis         │
                         │      :6379          │
                         └─────────────────────┘

                         ┌─────────────────────┐
                         │      MongoDB        │
                         │      Atlas          │
                         └─────────────────────┘
🛠️ Tech Stack
Frontend
React
Vite
Tailwind CSS
JavaScript
Redux
Axios
Backend
Node.js
Express.js
REST APIs
Microservices Architecture
AI
LangChain
LangGraph
Groq
Google AI
OpenRouter
AI Agent Workflows
Database
MongoDB
Mongoose
Caching & State
Redis
ioredis
Authentication
Session-based authentication
HTTP Cookies
Redis-backed sessions
Payments
Razorpay
DevOps
Docker
Docker Compose
Nginx
GitHub Actions
AWS

🔌 Microservices
API Gateway

Port: 8000

The API Gateway acts as the single entry point for the frontend.

It routes requests to:

/api/auth     → Auth Service
/api/chat     → Chat Service
/api/agent    → Agent Service
/api/billing  → Billing Service
🔐 Auth Service

Port: 8001

Responsibilities:

User authentication
User sessions
Cookie management
Redis session storage
User information
💬 Chat Service

Port: 8002

Responsibilities:

Conversations
Messages
Conversation history
Artifact management
MongoDB persistence
🤖 Agent Service

Port: 8003

Responsibilities:

AI agent orchestration
LangGraph workflows
AI model integration
Coding
Search
Vision
PDF generation
PPT generation
Image generation
File processing
💳 Billing Service

Port: 8004

Responsibilities:

Payment integration
Razorpay
Billing APIs
Payment-related database operations
⚡ Redis

Redis is used for fast-access application state and session/memory related functionality.

Application
     │
     ▼
   Redis
     │
     ├── Sessions
     └── Temporary / conversational state
🐳 Docker

Each backend service has its own Dockerfile.

Services:

Gateway   → 8000
Auth      → 8001
Chat      → 8002
Agent     → 8003
Billing   → 8004
Redis     → 6379

Docker Compose is used to orchestrate the backend infrastructure.

Start the services:

cd backend

docker compose up --build

Stop services:

docker compose down

Run in detached mode:

docker compose up -d --build
⚙️ Environment Variables

Create environment files for each service.

Example:

PORT=8000
FRONTEND_URL=http://localhost:5173
AUTH_SERVICE=http://localhost:8001
CHAT_SERVICE=http://localhost:8002
AGENT_SERVICE=http://localhost:8003
BILLING_SERVICE=http://localhost:8004
REDIS_URL=redis://localhost:6379

AI and payment credentials should be stored as environment variables.

💻 Local Development
1. Clone Repository
git clone https://github.com/hargb/BrainMesh.git
cd BrainMesh
2. Install Dependencies

Install dependencies for the frontend and backend services.

cd frontend
npm install

For each backend service:

npm install
3. Configure Environment

Create the required .env files for:

backend/gateway
backend/services/auth
backend/services/chat
backend/services/agent
backend/services/billing
frontend
4. Start Redis
docker run -d \
  --name brainmesh-redis \
  -p 6379:6379 \
  redis:latest
5. Start Backend Services

Start each microservice using its development command.

Example:

npm run dev
6. Start Frontend
cd frontend
npm run dev

The frontend runs on:

http://localhost:5173

The API Gateway runs on:

http://localhost:8000
🔐 Security

BrainMesh follows environment-based secret management.

Sensitive information such as:

MongoDB credentials
AI API keys
Razorpay secrets
Service account credentials

should never be committed to the repository.

The repository includes Git ignore rules for environment files and generated files.

📈 Scalability

The microservices architecture allows individual services to be scaled independently.

For example:

                 Load Balancer
                      │
               ┌──────┴──────┐
               │   Gateway   │
               └──────┬──────┘
                      │
          ┌───────────┼───────────┐
          ▼           ▼           ▼
       Agent       Chat        Billing
          │
          ▼
      AI Providers

The architecture makes it possible to deploy and scale AI-heavy workloads independently from authentication, chat, and billing workloads.

🚀 Deployment

The project is designed to be deployable using:

Docker
Docker Compose
AWS EC2
Nginx
HTTPS / SSL
GitHub Actions

A production deployment can follow:

                    Internet
                       │
                       ▼
                  ┌─────────┐
                  │  Nginx  │
                  │  :443   │
                  └────┬────┘
                       │
                       ▼
                  API Gateway
                     :8000
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
      Auth            Chat           Agent
     :8001           :8002          :8003
                                      │
                                      ▼
                                AI Providers

                    Billing
                     :8004

                    Redis
                     :6379

                 MongoDB Atlas

Roadmap
 Multi-agent architecture
 API Gateway
 Authentication service
 Chat service
 Agent service
 Billing service
 Redis integration
 MongoDB integration
 Dockerfiles
 Docker Compose
 Production AWS deployment
 Nginx reverse proxy
 HTTPS / SSL
 CI/CD pipeline
 Production monitoring
 Improved observability
🎯 Why BrainMesh?

Traditional AI applications often place most functionality inside a single backend.

BrainMesh separates major responsibilities into independent services, making the platform easier to:

develop
maintain
deploy
scale
debug
extend

The multi-agent architecture also allows new specialized AI capabilities to be added without redesigning the entire application.

👨‍💻 Author

Harsh Aggarwal

GitHub:
https://github.com/hargb

⭐ Support

If you find BrainMesh interesting, consider giving the repository a ⭐ on GitHub.
