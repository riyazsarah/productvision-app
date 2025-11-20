# ProductVision API - Testing Guide

## Available Ollama Models

Your MacBook has the following vision models installed:

| Model | Size | Parameters | Description |
|-------|------|------------|-------------|
| **llama3.2-vision:latest** | 7.8 GB | 10.7B | Latest Llama vision model (Best quality) |
| **minicpm-v:latest** | 5.5 GB | 7.6B | MiniCPM vision model |
| **bakllava:latest** | 4.7 GB | 7B | BakLLaVA vision model |
| **llava:latest** | 4.7 GB | 7B | LLaVA vision model (Default) |
| **llava-phi3:latest** | 2.9 GB | 4B | Smaller, faster LLaVA |
| **moondream:latest** | 1.7 GB | 1B | Smallest & fastest |

---

## Quick Test Commands

### 1. Health Check
```bash
curl http://localhost:8000/api/health | jq
```

### 2. Root Endpoint
```bash
curl http://localhost:8000/ | jq
```

### 3. Test with Default Model (llava)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Describe this product for an e-commerce listing"
  }' | jq
```

### 4. Test with llama3.2-vision (Largest - 7.8GB)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "What objects are visible in this image?",
    "model": "llama3.2-vision:latest"
  }' | jq
```

### 5. Test with minicpm-v (5.5GB)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Analyze this image and provide detailed information",
    "model": "minicpm-v:latest"
  }' | jq
```

### 6. Test with bakllava (4.7GB)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Describe the main features of this product",
    "model": "bakllava:latest"
  }' | jq
```

### 7. Test with llava-phi3 (2.9GB - Faster)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Generate a product title and description",
    "model": "llava-phi3:latest"
  }' | jq
```

### 8. Test with moondream (1.7GB - Smallest & Fastest)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "What is this product?",
    "model": "moondream:latest"
  }' | jq
```

---

## Error Handling Tests

### 9. Invalid Base64 String
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "invalid-base64-string",
    "prompt": "Describe this image"
  }' | jq
```

**Expected Response:**
```json
{
  "detail": {
    "status": "error",
    "error": {
      "code": "INVALID_IMAGE_FORMAT",
      "message": "Invalid base64 image encoding",
      "details": {}
    }
  }
}
```

### 10. Missing Required Field (prompt)
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC"
  }' | jq
```

**Expected Response:** 422 Validation Error

### 11. Image Too Large (>5MB)
```bash
# This would require a larger image - will be tested in integration tests
```

---

## Test with Your Own Image

To test with your own image:

1. Convert your image to base64:
```bash
base64 -i /path/to/your/image.jpg | tr -d '\n' > image_base64.txt
```

2. Use in curl:
```bash
IMAGE_BASE64=$(cat image_base64.txt)

curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d "{
    \"image\": \"$IMAGE_BASE64\",
    \"prompt\": \"Describe this product for an e-commerce listing\",
    \"model\": \"llava:latest\"
  }" | jq
```

---

## API Documentation

### Interactive Swagger UI
Open in browser: http://localhost:8000/docs

### ReDoc
Open in browser: http://localhost:8000/redoc

### OpenAPI JSON
```bash
curl http://localhost:8000/openapi.json | jq
```

---

## Server Information

- **Server URL:** http://localhost:8000
- **Status:** Running in background
- **Auto-reload:** Enabled (changes will automatically reload)

### Check Server Logs
The server is running in the background. To stop it, you'll need to find and kill the process.

---

## Notes

⚠️ **Important:** Currently in US-BE-001 phase - API returns mock responses. Actual AI model integration will be implemented in US-BE-003.

✅ **What's Working:**
- Request validation (base64, size limits, required fields)
- Response structure (success/error)
- Model parameter acceptance
- Error handling
- OpenAPI documentation

🔄 **Coming in US-BE-003:**
- Actual AI model integration with Ollama
- Real image analysis
- Model-specific responses
