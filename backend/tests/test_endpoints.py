"""
Unit tests for API endpoints.
Implements test cases from US-BE-001.
"""
import pytest
from fastapi import status


class TestAnalyzeEndpoint:
    """Test cases for POST /api/analyze endpoint."""

    def test_successful_image_analysis(self, client, valid_analyze_request):
        """
        TC-BE-001-01: Successful Image Analysis
        Verify that valid request returns successful response with description.
        """
        response = client.post("/api/analyze", json=valid_analyze_request)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()

        # Verify response structure
        assert data["status"] == "success"
        assert "data" in data
        assert "description" in data["data"]
        assert "model_used" in data["data"]
        assert "processing_time" in data["data"]
        assert "timestamp" in data["data"]

        # Verify processing time is reasonable
        assert data["data"]["processing_time"] < 30.0

    def test_successful_analysis_with_custom_model(
        self, client, valid_analyze_request_with_model
    ):
        """
        Verify that custom model parameter is respected.
        """
        response = client.post("/api/analyze", json=valid_analyze_request_with_model)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["data"]["model_used"] == "custom-model"

    def test_invalid_base64_format(self, client, invalid_base64_string):
        """
        TC-BE-001-02: Invalid Image Format
        Verify that invalid base64 string returns 400 error.
        """
        request_data = {
            "image": invalid_base64_string,
            "prompt": "Describe this image"
        }
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        data = response.json()
        assert data["detail"]["status"] == "error"
        # Error code changed from INVALID_IMAGE_FORMAT to INVALID_BASE64 after US-BE-002
        assert data["detail"]["error"]["code"] in ["INVALID_IMAGE_FORMAT", "INVALID_BASE64"]

    def test_missing_image_field(self, client):
        """
        TC-BE-001-03: Missing Required Fields - Image
        Verify that missing image field returns 422 validation error.
        """
        request_data = {"prompt": "Describe this image"}
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_missing_prompt_field(self, client, valid_base64_image):
        """
        TC-BE-001-03: Missing Required Fields - Prompt
        Verify that missing prompt field returns 422 validation error.
        """
        request_data = {"image": valid_base64_image}
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_empty_image_field(self, client):
        """
        Verify that empty image field returns validation error.
        """
        request_data = {
            "image": "",
            "prompt": "Describe this image"
        }
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_empty_prompt_field(self, client, valid_base64_image):
        """
        Verify that empty prompt field returns validation error.
        """
        request_data = {
            "image": valid_base64_image,
            "prompt": ""
        }
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_prompt_exceeds_max_length(self, client, valid_base64_image):
        """
        Verify that prompt exceeding 1000 characters returns validation error.
        """
        long_prompt = "x" * 1001
        request_data = {
            "image": valid_base64_image,
            "prompt": long_prompt
        }
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_image_too_large(self, client, large_base64_image):
        """
        TC-BE-001-02 Extended: Image Size Validation
        Verify that image exceeding 5MB returns error.
        """
        request_data = {
            "image": large_base64_image,
            "prompt": "Describe this image"
        }
        response = client.post("/api/analyze", json=request_data)

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        data = response.json()
        assert data["detail"]["error"]["code"] == "IMAGE_TOO_LARGE"

    def test_response_includes_timestamp(self, client, valid_analyze_request):
        """
        Verify that response includes ISO format timestamp.
        """
        response = client.post("/api/analyze", json=valid_analyze_request)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        timestamp = data["data"]["timestamp"]

        # Verify timestamp format (ISO 8601)
        from datetime import datetime
        datetime.fromisoformat(timestamp.replace('Z', '+00:00'))

    def test_invalid_json_payload(self, client):
        """
        Verify that invalid JSON payload returns appropriate error.
        """
        response = client.post(
            "/api/analyze",
            data="not-json",
            headers={"Content-Type": "application/json"}
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


class TestHealthEndpoint:
    """Test cases for GET /api/health endpoint."""

    def test_health_check_success(self, client):
        """
        TC-BE-001-04: Health Check
        Verify that health endpoint returns 200 with all status fields.
        """
        response = client.get("/api/health")

        assert response.status_code == status.HTTP_200_OK
        data = response.json()

        # Verify all required fields are present
        assert "status" in data
        assert "model_status" in data
        assert "version" in data
        assert "timestamp" in data

        # Verify field values
        assert data["status"] == "healthy"
        assert data["version"] == "1.0.0"

    def test_health_check_includes_timestamp(self, client):
        """
        Verify that health check includes valid timestamp.
        """
        response = client.get("/api/health")

        assert response.status_code == status.HTTP_200_OK
        data = response.json()

        # Verify timestamp format
        from datetime import datetime
        timestamp = data["timestamp"]
        datetime.fromisoformat(timestamp.replace('Z', '+00:00'))


class TestRootEndpoint:
    """Test cases for root endpoint."""

    def test_root_endpoint(self, client):
        """
        Verify that root endpoint returns API information.
        """
        response = client.get("/")

        assert response.status_code == status.HTTP_200_OK
        data = response.json()

        assert "name" in data
        assert "version" in data
        assert "status" in data
        assert data["status"] == "running"


# Note: CORS tests are not included here because TestClient doesn't
# properly test CORS middleware. CORS will be verified manually when
# the server is running by checking response headers.
