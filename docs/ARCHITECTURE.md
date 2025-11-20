# ProductVision Architecture Documentation

## Overview

This document provides a comprehensive overview of the ProductVision architecture, complementing the visual diagram in `architecture-diagram.drawio`.

## How to View the Diagram

1. **Online**: Go to https://app.diagrams.net
2. **Open File**: Select "Open Existing Diagram"
3. **Load**: Navigate to `/docs/architecture-diagram.drawio`
4. **Alternative**: Use draw.io desktop app or VS Code extension

## Architecture Layers

### 1. User Layer
**Purpose**: Multi-device access to the application

**Components**:
- Desktop browsers (Chrome, Firefox, Safari)
- Tablet browsers (iPad, Android tablets)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Progressive Web App (PWA) installation

**Key Features**:
- Responsive design across all devices
- Same functionality on all platforms
- PWA enables offline capabilities

---

### 2. Frontend Layer - React 18

**Purpose**: User interface and client-side logic

#### Components Section

**ImageUpload Component**:
- Drag-and-drop interface
- File browser fallback
- Format validation (JPG, PNG, GIF, WebP)
- Size validation (5MB max)
- Image preview

**PromptInput Component**:
- Custom text input
- Preset templates (Detail, Objects, E-commerce, Alt Text)
- Character counter (500 max)
- Clear/reset functionality

**ResultsDisplay Component**:
- AI-generated description display
- Model and timing metadata
- Copy-to-clipboard
- Export (JSON, CSV, TXT)
- Result history (last 10)

**Supporting Components**:
- Header (dark mode toggle)
- Footer (info and links)
- LoadingSpinner (loading/error states)

#### State Management

**useReducer Pattern**:
```javascript
State: {
  image: null,
  prompt: '',
  result: null,
  isLoading: false,
  error: null,
  history: []
}

Actions:
- SET_IMAGE
- SET_PROMPT
- ANALYSIS_START
- ANALYSIS_SUCCESS
- ANALYSIS_ERROR
- RESET
```

#### API Services

**Axios HTTP Client**:
- `analyzeImage(image, prompt, model)` - POST /api/analyze
- `checkHealth()` - GET /api/health

#### Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2 | UI Framework |
| React Router | 6.21 | Navigation |
| React Query | 3.39 | Data Fetching |
| Tailwind CSS | 3.4 | Styling |
| React Dropzone | 14.2 | File Upload |
| React Hot Toast | 2.4 | Notifications |
| Testing Library | - | Unit Testing (70% coverage) |

---

### 3. Backend Layer - FastAPI

**Purpose**: API endpoints, business logic, and AI integration

#### Security Layer

**CORS (Cross-Origin Resource Sharing)**:
- Origin validation
- Whitelisted domains only
- Configurable via environment

**Rate Limiter**:
- 10 requests per minute per IP
- Prevents API abuse
- Configurable limits

**Input Sanitization**:
- HTML/script removal
- SQL injection prevention
- XSS protection

#### API Endpoints

**POST /api/analyze**:
```json
Request: {
  "image": "base64_string",
  "prompt": "string",
  "model": "llava"
}

Response: {
  "status": "success",
  "data": {
    "description": "AI generated text",
    "model_used": "llava",
    "processing_time": 2.45,
    "timestamp": "2025-01-20T10:00:00Z"
  }
}
```

**GET /api/health**:
```json
Response: {
  "status": "healthy",
  "model_status": "connected",
  "version": "1.0.0",
  "timestamp": "2025-01-20T10:00:00Z"
}
```

#### Service Layer

**ImageProcessor Service**:
- Format validation (magic numbers, not just extensions)
- Size checking (5MB limit)
- Base64 encoding/decoding
- Image optimization and compression
- EXIF data removal

**AIService**:
- Ollama client integration
- LLaVA model communication
- Prompt processing
- Response generation
- Error handling and retries

**ValidationService**:
- Input validation with Pydantic
- Security checks
- Comprehensive error handling

#### Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| FastAPI | 0.109 | Async Web Framework |
| Uvicorn | 0.27 | ASGI Server |
| Pydantic | 2.5 | Data Validation |
| Ollama SDK | 0.1.7 | AI Integration |
| Pillow | 10.2 | Image Processing |
| python-magic | 0.4.27 | File Type Detection |
| SlowAPI | 0.1.9 | Rate Limiting |
| Bleach | 6.1 | Input Sanitization |
| pytest + coverage | - | Testing (80% coverage) |
| black, flake8, pylint, mypy | - | Code Quality |

---

### 4. AI Infrastructure Layer

**Purpose**: Vision AI model hosting and inference

#### Ollama Service

**Configuration**:
- Port: 11434
- API Endpoint: `/api/generate`
- Health Check: `/api/tags`
- Local deployment

**Features**:
- Model management
- API compatibility
- Resource optimization
- Multi-model support

#### LLaVA Vision Model

**Specifications**:
- Model Name: `llava`
- Size: ~4.7 GB
- Type: Vision-Language Model

**Capabilities**:
- Image understanding
- Natural language generation
- Custom prompt processing
- Context-aware responses

**Performance**:
- Average response: < 10 seconds
- 95th percentile: < 30 seconds
- Concurrent requests: 10+

---

### 5. Optional Services Layer

**Purpose**: Enhanced functionality (not required for MVP)

#### PostgreSQL Database

**Configuration**:
- Version: 15 (Alpine)
- Port: 5432

**Usage**:
- Analysis history storage
- User data (future)
- Analytics and metrics

#### Redis Cache

**Configuration**:
- Version: 7 (Alpine)
- Port: 6379

**Usage**:
- Response caching
- Session storage
- Rate limiting counters

#### Nginx Reverse Proxy

**Configuration**:
- Ports: 80 (HTTP), 443 (HTTPS)

**Usage**:
- Load balancing
- SSL/TLS termination
- Static file serving
- Request caching

---

## Data Flow

### Complete Request Flow

1. **User Action** → User uploads image and enters prompt
2. **Frontend Processing** → ImageUpload validates file, converts to base64
3. **State Update** → useReducer updates application state
4. **API Call** → Axios sends POST request to backend
5. **Security Layer** → CORS check, rate limiting, input sanitization
6. **API Endpoint** → FastAPI receives and routes request
7. **Image Processing** → ImageProcessor validates and optimizes image
8. **AI Service** → AIService sends request to Ollama
9. **Model Inference** → LLaVA processes image with prompt
10. **Response Generation** → AI generates description
11. **Backend Response** → FastAPI formats and returns JSON
12. **Frontend Update** → State updated with result
13. **UI Display** → ResultsDisplay shows description

### Typical Response Time Breakdown

```
Total: ~5-10 seconds
├─ Frontend (< 1s)
│  ├─ Image validation: 0.1s
│  └─ Base64 encoding: 0.5s
├─ Network (< 0.5s)
│  └─ API request/response: 0.3s
├─ Backend Processing (< 2s)
│  ├─ Security checks: 0.1s
│  ├─ Image validation: 0.5s
│  └─ Image optimization: 1.0s
└─ AI Inference (3-8s)
   └─ LLaVA processing: variable
```

---

## Security Architecture

### Defense in Depth

**Layer 1: Frontend**
- Client-side validation
- File type checking
- Size limits enforcement

**Layer 2: Network**
- HTTPS encryption
- CORS protection
- Rate limiting

**Layer 3: Backend**
- Input sanitization
- Magic number validation
- SQL injection prevention
- XSS protection

**Layer 4: Application**
- Error handling
- Logging and monitoring
- Secure defaults

### Security Headers

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000
Content-Security-Policy: default-src 'self'
```

---

## Deployment Architecture

### Development Environment

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │     │   Backend       │     │   Ollama        │
│   localhost:    │────▶│   localhost:    │────▶│   localhost:    │
│   3000          │     │   8000          │     │   11434         │
└─────────────────┘     └─────────────────┘     └─────────────────┘
     npm start            uvicorn              ollama serve
```

### Docker Compose Deployment

```
┌─────────────────────────────────────────────────────┐
│                  Docker Network                      │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │Frontend  │  │Backend   │  │Ollama    │         │
│  │Container │  │Container │  │Container │         │
│  │Port:3000 │  │Port:8000 │  │Port:11434│         │
│  └──────────┘  └──────────┘  └──────────┘         │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │Postgres  │  │Redis     │  │Nginx     │         │
│  │Optional  │  │Optional  │  │Optional  │         │
│  └──────────┘  └──────────┘  └──────────┘         │
└─────────────────────────────────────────────────────┘
```

**Command**: `docker-compose up -d`

### Production Deployment

```
                    ┌─────────────────┐
                    │   Load Balancer │
                    │   (Nginx/ALB)   │
                    └────────┬────────┘
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
     ┌───────────┐    ┌───────────┐    ┌───────────┐
     │Frontend   │    │Frontend   │    │Frontend   │
     │Instance 1 │    │Instance 2 │    │Instance N │
     └─────┬─────┘    └─────┬─────┘    └─────┬─────┘
           │                │                │
           └────────────────┼────────────────┘
                            ▼
                    ┌───────────────┐
                    │   API Gateway │
                    └───────┬───────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
     ┌───────────┐   ┌───────────┐   ┌───────────┐
     │Backend    │   │Backend    │   │Backend    │
     │Instance 1 │   │Instance 2 │   │Instance N │
     └─────┬─────┘   └─────┬─────┘   └─────┬─────┘
           │               │               │
           └───────────────┼───────────────┘
                           ▼
                   ┌───────────────┐
                   │  Ollama Fleet │
                   │  (Load Bal.)  │
                   └───────────────┘
```

---

## Performance Characteristics

### Key Metrics

| Metric | Target | Notes |
|--------|--------|-------|
| Initial Page Load | < 3s | First Contentful Paint |
| Time to Interactive | < 5s | Fully functional |
| API Response (no AI) | < 2s | Validation + processing |
| AI Processing | < 30s | 95th percentile |
| Concurrent Users | 100+ | Without degradation |
| Uptime | 99.9% | Service availability |

### Resource Requirements

**Frontend**:
- Memory: ~100MB per instance
- CPU: Minimal (static serving)

**Backend**:
- Memory: ~500MB per instance
- CPU: 2+ cores recommended

**Ollama**:
- Memory: 4-8GB (model in RAM)
- CPU: 4+ cores recommended
- GPU: Optional (significantly faster)

---

## Scalability Considerations

### Horizontal Scaling

**Frontend**: Easy
- Static files via CDN
- Multiple instances behind load balancer
- No state to share

**Backend**: Moderate
- Stateless API design
- Horizontal pod autoscaling
- Session in Redis (if needed)

**Ollama**: Challenging
- Model loading overhead
- Consider model replication
- GPU scheduling complexity

### Vertical Scaling

**When to scale**:
- Ollama memory pressure → More RAM
- Slow AI inference → Add GPU
- Backend bottleneck → More CPU cores

---

## Monitoring and Observability

### Health Checks

```
Frontend: /_health
Backend: /api/health
Ollama: localhost:11434/api/tags
```

### Key Metrics to Monitor

1. **Frontend**
   - Page load times
   - Error rates
   - User engagement

2. **Backend**
   - Request rate
   - Response times
   - Error rates
   - Queue depth

3. **Ollama**
   - Model availability
   - Inference time
   - Memory usage
   - GPU utilization

### Logging Strategy

**Frontend**: Console errors + Sentry
**Backend**: Structured JSON logs
**Ollama**: Service logs

---

## User Stories Mapping

### Backend Implementation

| Component | User Story |
|-----------|------------|
| API Endpoints | US-BE-001 |
| ImageProcessor | US-BE-002 |
| AIService | US-BE-003 |
| Security Layer | US-BE-004 |

### Frontend Implementation

| Component | User Story |
|-----------|------------|
| ImageUpload | US-FE-001 |
| PromptInput | US-FE-002 |
| ResultsDisplay | US-FE-003 |
| App Integration | US-FE-004 |

---

## Technology Decisions

### Why React?
- Component reusability
- Large ecosystem
- Strong community support
- PWA capabilities

### Why FastAPI?
- Async support (non-blocking)
- Automatic API documentation
- Type hints and validation
- High performance

### Why Ollama?
- Local deployment (no API costs)
- Easy model management
- Multiple model support
- Privacy (data stays local)

### Why LLaVA?
- State-of-the-art vision model
- Free and open-source
- Good accuracy
- Reasonable size

---

## Future Enhancements

### Planned Features

1. **Batch Processing**
   - Multiple image upload
   - Queue management
   - Progress tracking

2. **Model Selection**
   - Multiple AI models
   - Model comparison
   - User preferences

3. **Authentication**
   - User accounts
   - JWT tokens
   - API keys

4. **Analytics Dashboard**
   - Usage statistics
   - Performance metrics
   - Cost analysis

### Architecture Evolution

```
Current (MVP):
User → React → FastAPI → Ollama → LLaVA

Future (Scale):
User → CDN → React → API Gateway → Backend Pool → Model Fleet
                                    ↓
                                  Cache Layer
                                    ↓
                                  Database
```

---

## References

- Main Documentation: `/README.md`
- Backend Details: `/backend/README.md`
- Frontend Details: `/frontend/README.md`
- User Stories: `/tasks/backend/` and `/tasks/frontend/`
- CLAUDE.md: `/CLAUDE.md`
- Architecture Diagram: `/docs/architecture-diagram.drawio`
