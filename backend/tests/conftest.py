"""
Pytest configuration and fixtures for backend tests.
"""
import base64
import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """Create a test client for the FastAPI app."""
    return TestClient(app)


@pytest.fixture
def valid_base64_image():
    """Generate a valid base64 encoded image (1x1 PNG)."""
    # Create a proper PNG using PIL to ensure it passes MIME detection
    img = Image.new('RGB', (1, 1), color='black')
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    png_bytes = buffer.getvalue()
    return base64.b64encode(png_bytes).decode('utf-8')


@pytest.fixture
def large_base64_image():
    """Generate a base64 encoded image exceeding size limit (>5MB)."""
    # Create a large byte string (6MB)
    large_bytes = b'x' * (6 * 1024 * 1024)
    return base64.b64encode(large_bytes).decode('utf-8')


@pytest.fixture
def invalid_base64_string():
    """Generate an invalid base64 string."""
    return "not-valid-base64!@#$%"


@pytest.fixture
def valid_analyze_request(valid_base64_image):
    """Generate a valid analyze request payload."""
    return {
        "image": valid_base64_image,
        "prompt": "Describe this image in detail"
    }


@pytest.fixture
def valid_analyze_request_with_model(valid_base64_image):
    """Generate a valid analyze request with custom model."""
    return {
        "image": valid_base64_image,
        "prompt": "What objects are in this image?",
        "model": "custom-model"
    }
