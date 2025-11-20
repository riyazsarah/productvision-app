# ProductVision Backend

FastAPI-based backend service for AI-powered image analysis using Ollama's LLaVA vision model.

## Overview

The ProductVision backend provides RESTful API endpoints for processing images with AI vision models. It handles image upload, validation, processing, and integration with Ollama's LLaVA model to generate intelligent descriptions based on custom prompts.

## Features

- RESTful API with automatic documentation (Swagger/ReDoc)
- Image validation and processing (JPG, PNG, GIF, WebP)
- Integration with Ollama LLaVA vision model
- Security features (rate limiting, CORS, input sanitization)
- Comprehensive error handling
- Base64 image encoding/decoding
- Health check endpoint

## Technology Stack

- **Framework**: FastAPI 0.109.0
- **Server**: Uvicorn with standard extras
- **AI Integration**: Ollama 0.1.7
- **Image Processing**: Pillow 10.2.0, python-magic
- **Security**: slowapi (rate limiting), bleach (sanitization)
- **Validation**: Pydantic 2.5.0
- **Testing**: pytest, pytest-asyncio, pytest-cov
- **Code Quality**: black, flake8, pylint, mypy

## Prerequisites

- Python 3.9 or higher
- Ollama installed locally
- LLaVA model pulled in Ollama

## Quick Start

### 1. Install Ollama and LLaVA

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama service
brew services start ollama

# Pull LLaVA model (~4.7 GB)
ollama pull llava

# Verify installation
ollama list
```

### 2. Set Up Backend

```bash
# Navigate to backend directory
cd productvision-app/backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env
```

### 3. Configure Environment

Edit `.env` file with your settings:

```bash
# Server Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=True

# CORS Settings
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# AI Model Configuration
MODEL_TYPE=llava
OLLAMA_URL=http://localhost:11434

# Upload Limits
MAX_UPLOAD_SIZE_MB=5
ALLOWED_FORMATS=jpg,jpeg,png,gif,webp

# Security
RATE_LIMIT_PER_MINUTE=10
SECRET_KEY=your-secret-key-here

# Optional: Database
DATABASE_URL=postgresql://user:password@localhost:5432/productvision
```

### 4. Run the Server

```bash
# Development mode with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at:
- API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── endpoints/
│   │   │   ├── __init__.py
│   │   │   ├── analyze.py      # Image analysis endpoint
│   │   │   └── health.py       # Health check endpoint
│   │   ├── __init__.py
│   │   └── dependencies.py     # Shared dependencies
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # Configuration management
│   │   └── security.py         # Security utilities
│   ├── models/
│   │   ├── __init__.py
│   │   ├── request.py          # Request models
│   │   └── response.py         # Response models
│   ├── services/
│   │   ├── __init__.py
│   │   ├── image_processor.py  # Image validation/processing
│   │   └── ai_service.py       # Ollama/LLaVA integration
│   ├── __init__.py
│   └── main.py                 # FastAPI application entry
├── tests/
│   ├── __init__.py
│   ├── test_api.py
│   ├── test_image_processor.py
│   └── test_ai_service.py
├── .env.example
├── .gitignore
├── Dockerfile
├── requirements.txt
└── README.md
```

## API Endpoints

### POST /api/analyze

Analyze an image with a custom prompt.

**Request Body:**
```json
{
  "image": "base64_encoded_image_string",
  "prompt": "Describe this image in detail",
  "model": "llava"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "description": "AI-generated description text",
    "model_used": "llava",
    "processing_time": 2.45,
    "timestamp": "2025-01-20T10:00:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "status": "error",
  "error": {
    "code": "INVALID_IMAGE",
    "message": "Invalid image format",
    "details": {}
  }
}
```

### GET /api/health

Check system health and model availability.

**Success Response (200):**
```json
{
  "status": "healthy",
  "model_status": "connected",
  "version": "1.0.0",
  "timestamp": "2025-01-20T10:00:00Z"
}
```

## Development

### Running Tests

```bash
# Run all tests
pytest tests/ -v

# Run with coverage
pytest tests/ -v --cov=app

# Run specific test file
pytest tests/test_api.py -v

# Run specific test function
pytest tests/test_api.py::test_analyze_endpoint -v
```

### Code Quality

```bash
# Format code with Black
black app/

# Lint with flake8
flake8 app/

# Lint with pylint
pylint app/

# Type checking with mypy
mypy app/
```

### Pre-commit Hooks

```bash
# Install pre-commit
pip install pre-commit

# Install git hooks
pre-commit install

# Run manually
pre-commit run --all-files
```

## Implementation Guide

### User Stories

This backend implements the following user stories (see `/tasks/backend/` for details):

1. **US-BE-001**: API Endpoints Implementation
   - POST /api/analyze endpoint
   - GET /api/health endpoint
   - Consistent JSON response structure
   - OpenAPI documentation

2. **US-BE-002**: Image Processing and Validation
   - Multi-format support (JPG, PNG, GIF, WebP)
   - File size validation (5MB limit)
   - Base64 encoding/decoding
   - Security scanning

3. **US-BE-003**: AI Model Integration
   - Ollama/LLaVA integration
   - Custom prompt processing
   - Response time optimization (< 30s)
   - Error handling and fallbacks

4. **US-BE-004**: Security and Validation
   - Input sanitization
   - Rate limiting (10 requests/minute)
   - CORS configuration
   - File upload security

### Key Implementation Files

#### Image Processor Service
```python
# app/services/image_processor.py
from PIL import Image
import base64
import magic
from io import BytesIO

class ImageProcessor:
    ALLOWED_FORMATS = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    MAX_SIZE_MB = 5

    @staticmethod
    def validate_image(image_base64: str) -> bool:
        """Validate image format and size"""
        pass

    @staticmethod
    def decode_base64_image(image_base64: str) -> Image.Image:
        """Decode base64 string to PIL Image"""
        pass

    @staticmethod
    def optimize_image(image: Image.Image) -> Image.Image:
        """Compress and optimize image"""
        pass
```

#### AI Service
```python
# app/services/ai_service.py
import ollama
from typing import Optional

class AIService:
    def __init__(self, model_name: str = "llava"):
        self.model_name = model_name
        self.client = ollama.Client()

    async def analyze_image(
        self,
        image_path: str,
        prompt: str
    ) -> Optional[str]:
        """Analyze image with LLaVA model"""
        pass
```

## Performance Requirements

- **API Response Time**: < 2 seconds (excluding AI processing)
- **AI Processing Time**: < 30 seconds per image
- **Concurrent Requests**: Support 10+ simultaneous requests
- **Memory Usage**: < 4GB per request
- **Uptime**: 99.9% availability

## Security

### Implemented Security Measures

1. **Input Validation**
   - Pydantic models for request/response validation
   - File type verification using magic numbers
   - Size limits enforced

2. **Rate Limiting**
   - 10 requests per minute per IP
   - Configurable via environment variables

3. **CORS Configuration**
   - Whitelist-based origin control
   - Configurable allowed methods and headers

4. **Sanitization**
   - Input sanitization using bleach
   - HTML/script tag removal
   - SQL injection prevention

5. **Security Headers**
   - X-Content-Type-Options: nosniff
   - X-Frame-Options: DENY
   - X-XSS-Protection: 1; mode=block

### Common Security Issues

**SQL Injection**: All database queries use parameterized statements.
**XSS**: User inputs are sanitized; responses are properly escaped.
**File Upload Exploits**: Files validated by magic numbers, not just extensions.
**DoS**: Rate limiting and request size limits prevent abuse.

## Troubleshooting

### Ollama Connection Issues

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama service
brew services restart ollama

# Check Ollama logs
tail -f ~/.ollama/logs/server.log
```

### Common Errors

**Error**: `Model not found`
```bash
# Solution: Pull the LLaVA model
ollama pull llava
```

**Error**: `CORS error`
```bash
# Solution: Check CORS_ORIGINS in .env file
# Make sure frontend URL is included
```

**Error**: `File too large`
```bash
# Solution: Image exceeds 5MB limit
# Compress image before uploading
```

## Docker Deployment

```bash
# Build Docker image
docker build -t productvision-backend .

# Run container
docker run -p 8000:8000 \
  -e OLLAMA_URL=http://host.docker.internal:11434 \
  productvision-backend

# Or use docker-compose
cd ..
docker-compose up backend
```

## Monitoring and Logging

```python
# app/core/logging.py
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)
```

## Contributing

1. Follow PEP 8 style guide
2. Use type hints for all functions
3. Write docstrings for public functions
4. Maintain 80%+ test coverage
5. Run tests before committing
6. Use Black for code formatting

## Testing Coverage

Target coverage: **80%** minimum

```bash
# Generate coverage report
pytest --cov=app --cov-report=html

# View coverage report
open htmlcov/index.html
```

## API Documentation

When the server is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/your-org/productvision-app/issues)
- User Stories: See `/tasks/backend/` directory
- Main Documentation: See `/README.md`
