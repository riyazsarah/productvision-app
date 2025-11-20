#!/bin/bash

# ProductVision API - Test Commands
# =================================

echo "ProductVision API Test Commands"
echo "================================"
echo ""

# Generate a base64 encoded 1x1 PNG image
BASE64_IMAGE="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC"

echo "1. Health Check"
echo "==============="
echo ""
echo "curl http://localhost:8000/api/health | jq"
echo ""

echo "2. Root Endpoint"
echo "================"
echo ""
echo "curl http://localhost:8000/ | jq"
echo ""

echo "3. Test with Default Model (llava)"
echo "===================================="
echo ""
cat << 'CURL1'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Describe this product for an e-commerce listing"
  }' | jq
CURL1
echo ""

echo "4. Test with llama3.2-vision (Largest Model - 7.8GB)"
echo "====================================================="
echo ""
cat << 'CURL2'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "What objects are visible in this image?",
    "model": "llama3.2-vision:latest"
  }' | jq
CURL2
echo ""

echo "5. Test with minicpm-v (5.5GB)"
echo "==============================="
echo ""
cat << 'CURL3'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Analyze this image and provide detailed information",
    "model": "minicpm-v:latest"
  }' | jq
CURL3
echo ""

echo "6. Test with bakllava (4.7GB)"
echo "=============================="
echo ""
cat << 'CURL4'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Describe the main features of this product",
    "model": "bakllava:latest"
  }' | jq
CURL4
echo ""

echo "7. Test with llava-phi3 (2.9GB - Faster)"
echo "========================================="
echo ""
cat << 'CURL5'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "Generate a product title and description",
    "model": "llava-phi3:latest"
  }' | jq
CURL5
echo ""

echo "8. Test with moondream (1.7GB - Smallest & Fastest)"
echo "===================================================="
echo ""
cat << 'CURL6'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC",
    "prompt": "What is this product?",
    "model": "moondream:latest"
  }' | jq
CURL6
echo ""

echo "9. Test Error Handling - Invalid Base64"
echo "========================================"
echo ""
cat << 'CURL7'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "invalid-base64-string",
    "prompt": "Describe this image"
  }' | jq
CURL7
echo ""

echo "10. Test Error Handling - Missing Required Field"
echo "================================================="
echo ""
cat << 'CURL8'
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMAAAACAAHiIbwzAAAAAElFTkSuQmCC"
  }' | jq
CURL8
echo ""

echo "11. Access API Documentation"
echo "============================"
echo ""
echo "Open in browser: http://localhost:8000/docs"
echo "Or: open http://localhost:8000/docs"
echo ""

