"""
API endpoints for image analysis and health check.
Implements US-BE-001, US-BE-002, US-BE-003 requirements.
Updated for US-BE-004 Security and Validation.
"""
import time
from datetime import datetime, UTC
from fastapi import APIRouter, HTTPException, status, Request
from app.models.schemas import (
    AnalyzeRequest,
    SuccessResponse,
    AnalysisData,
    ErrorResponse,
    ErrorDetail,
    HealthResponse
)
from app.core.config import settings
from app.services.image_processor import ImageProcessor, ImageProcessingError
from app.services.ollama_service import OllamaVisionService, OllamaServiceError
from app.services.security_service import SecurityService
from app.core.limiter import limiter

router = APIRouter()


@router.post(
    "/analyze",
    response_model=SuccessResponse,
    status_code=status.HTTP_200_OK,
    responses={
        400: {"model": ErrorResponse, "description": "Bad Request"},
        429: {"model": ErrorResponse, "description": "Too Many Requests"},
        500: {"model": ErrorResponse, "description": "Internal Server Error"}
    },
    summary="Analyze Image",
    description="Analyzes an image using AI vision model and returns description"
)
@limiter.limit(settings.RATE_LIMIT)
async def analyze_image(request: Request, data: AnalyzeRequest):
    """
    Analyze an image with a custom prompt.

    Complete Pipeline (US-BE-001, US-BE-002, US-BE-003, US-BE-004):
    1. Rate limit check
    2. Validate and process image (format, size, sanitization, optimization)
    3. Sanitize input prompt
    4. Analyze with AI model using Ollama

    Args:
        request: FastAPI Request object (needed for rate limiting)
        data: AnalyzeRequest containing base64 image and prompt

    Returns:
        SuccessResponse with analysis results

    Raises:
        HTTPException: For invalid input or processing errors
    """
    start_time = time.time()

    try:
        # Step 1: Initialize services
        image_processor = ImageProcessor()
        ai_service = OllamaVisionService()

        # Step 2: Sanitize Prompt (US-BE-004)
        clean_prompt = SecurityService.sanitize_input(data.prompt)

        # Step 3: Process image (US-BE-002)
        # Handles: base64 decode, size check, format validation, EXIF removal, compression
        processed_image, image_metadata = image_processor.process_base64_image(data.image)

        # Step 4: Analyze with AI model (US-BE-003)
        model_name = data.model or settings.MODEL_TYPE
        ai_result = ai_service.analyze_image(
            image_bytes=processed_image,
            prompt=clean_prompt,
            model_name=model_name
        )

        # Step 5: Build response
        processing_time = time.time() - start_time

        analysis_data = AnalysisData(
            description=ai_result['description'],
            model_used=ai_result['model_used'],
            processing_time=round(processing_time, 2),
            timestamp=datetime.now(UTC)
        )

        return SuccessResponse(data=analysis_data)

    except ImageProcessingError as e:
        # Handle image processing errors (US-BE-002)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "status": "error",
                "error": {
                    "code": e.code,
                    "message": e.message,
                    "details": e.details
                }
            }
        )
    except OllamaServiceError as e:
        # Handle AI service errors (US-BE-003)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "error",
                "error": {
                    "code": e.code,
                    "message": e.message,
                    "details": e.details
                }
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "status": "error",
                "error": {
                    "code": "INTERNAL_ERROR",
                    "message": "An unexpected error occurred during processing",
                    "details": {}
                }
            }
        )


@router.get(
    "/models",
    status_code=status.HTTP_200_OK,
    summary="List Available Models",
    description="Get list of available Ollama vision models"
)
async def list_models():
    """
    List available Ollama models.

    Returns:
        Dict with available models list
    """
    try:
        ai_service = OllamaVisionService()
        models = ai_service.list_models()
        return {
            "status": "success",
            "data": {
                "models": models,
                "default_model": settings.MODEL_TYPE
            }
        }
    except OllamaServiceError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "error",
                "error": {
                    "code": e.code,
                    "message": e.message,
                    "details": e.details
                }
            }
        )


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Health Check",
    description="Check the health status of the API and AI model"
)
async def health_check():
    """
    Health check endpoint to verify API and model status.

    Returns:
        HealthResponse with system health information
    """
    # Check Ollama service status (US-BE-003)
    try:
        ai_service = OllamaVisionService()
        health_info = ai_service.check_health()
        model_status = health_info['status']
    except OllamaServiceError:
        model_status = "not_connected"

    return HealthResponse(
        status="healthy",
        model_status=model_status,
        version=settings.APP_VERSION,
        timestamp=datetime.now(UTC)
    )
