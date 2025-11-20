"""
Ollama Vision AI Service.
Implements US-BE-003 requirements for AI model integration.
"""
import base64
import time
from typing import Dict, Any, Optional, List
import ollama
from app.core.config import settings


class OllamaServiceError(Exception):
    """Custom exception for Ollama service errors."""

    def __init__(self, code: str, message: str, details: Dict[str, Any] = None):
        self.code = code
        self.message = message
        self.details = details or {}
        super().__init__(message)


class OllamaVisionService:
    """
    Service for interacting with Ollama vision models.

    Follows SOLID principles:
    - Single Responsibility: Only handles Ollama AI interactions
    - Open/Closed: Extendable for new model types
    - Liskov Substitution: Can be replaced with other AI services
    - Interface Segregation: Simple, focused interface
    - Dependency Inversion: Depends on configuration abstraction
    """

    # Default fallback model
    DEFAULT_MODEL = "llava:latest"

    def __init__(self, host: Optional[str] = None):
        """
        Initialize Ollama service.

        Args:
            host: Ollama server URL (defaults to config value)
        """
        self.host = host or settings.OLLAMA_HOST
        self.client = ollama.Client(host=self.host)
        self.timeout = settings.MODEL_TIMEOUT_SECONDS

    def check_health(self) -> Dict[str, Any]:
        """
        Check if Ollama service is available and list available models.

        Returns:
            Dict with status and available models

        Raises:
            OllamaServiceError: If service is unavailable
        """
        try:
            models_response = self.client.list()
            models = [model['name'] for model in models_response.get('models', [])]

            return {
                "status": "connected",
                "available_models": models,
                "host": self.host
            }
        except Exception as e:
            raise OllamaServiceError(
                code="SERVICE_UNAVAILABLE",
                message="Ollama service is not available",
                details={
                    "host": self.host,
                    "error": str(e)
                }
            )

    def list_models(self) -> List[str]:
        """
        Get list of available vision models.

        Returns:
            List of model names

        Raises:
            OllamaServiceError: If service is unavailable
        """
        try:
            response = self.client.list()
            # Handle different response formats
            models = response.get('models', [])
            if isinstance(models, list) and len(models) > 0:
                # Extract model names - handle both dict and object formats
                model_names = []
                for model in models:
                    if isinstance(model, dict):
                        model_names.append(model.get('name', model.get('model', '')))
                    else:
                        # Handle object with attributes
                        model_names.append(getattr(model, 'name', getattr(model, 'model', '')))
                return [name for name in model_names if name]
            return []
        except Exception as e:
            raise OllamaServiceError(
                code="MODEL_LIST_FAILED",
                message="Failed to retrieve model list",
                details={"error": str(e)}
            )

    def analyze_image(
        self,
        image_bytes: bytes,
        prompt: str,
        model_name: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Analyze an image using specified Ollama vision model.

        Args:
            image_bytes: Processed image data
            prompt: User prompt for analysis
            model_name: Model to use (defaults to llava:latest)

        Returns:
            Dict containing:
                - description: AI-generated description
                - model_used: Name of model that processed the request
                - processing_time: Time taken for analysis

        Raises:
            OllamaServiceError: If model is unavailable or analysis fails
        """
        start_time = time.time()
        model_to_use = model_name or self.DEFAULT_MODEL

        try:
            # Convert image bytes to base64 for Ollama API
            image_base64 = base64.b64encode(image_bytes).decode('utf-8')

            # Call Ollama API
            response = self.client.generate(
                model=model_to_use,
                prompt=prompt,
                images=[image_base64],
                options={
                    "temperature": 0.7,
                }
            )

            processing_time = time.time() - start_time

            return {
                "description": response['response'],
                "model_used": model_to_use,
                "processing_time": round(processing_time, 2)
            }

        except ollama.ResponseError as e:
            # Model not found - try fallback
            if model_to_use != self.DEFAULT_MODEL:
                return self._fallback_to_default(image_bytes, prompt, model_to_use, str(e))
            else:
                raise OllamaServiceError(
                    code="MODEL_NOT_FOUND",
                    message=f"Model '{model_to_use}' is not available",
                    details={
                        "requested_model": model_to_use,
                        "error": str(e)
                    }
                )

        except Exception as e:
            # Try fallback if not already using default
            if model_to_use != self.DEFAULT_MODEL:
                return self._fallback_to_default(image_bytes, prompt, model_to_use, str(e))
            else:
                raise OllamaServiceError(
                    code="ANALYSIS_FAILED",
                    message="Failed to analyze image",
                    details={
                        "model": model_to_use,
                        "error": str(e)
                    }
                )

    def _fallback_to_default(
        self,
        image_bytes: bytes,
        prompt: str,
        failed_model: str,
        error: str
    ) -> Dict[str, Any]:
        """
        Fallback to default model if requested model fails.

        Args:
            image_bytes: Image data
            prompt: User prompt
            failed_model: Name of model that failed
            error: Error message from failed attempt

        Returns:
            Analysis result from default model

        Raises:
            OllamaServiceError: If fallback also fails
        """
        try:
            # Try with default model
            image_base64 = base64.b64encode(image_bytes).decode('utf-8')
            start_time = time.time()

            response = self.client.generate(
                model=self.DEFAULT_MODEL,
                prompt=prompt,
                images=[image_base64],
                options={
                    "temperature": 0.7,
                }
            )

            processing_time = time.time() - start_time

            return {
                "description": response['response'],
                "model_used": self.DEFAULT_MODEL,
                "processing_time": round(processing_time, 2),
                "fallback_used": True,
                "original_model_error": f"Failed to use {failed_model}: {error}"
            }

        except Exception as fallback_error:
            raise OllamaServiceError(
                code="FALLBACK_FAILED",
                message=f"Both primary model '{failed_model}' and fallback model '{self.DEFAULT_MODEL}' failed",
                details={
                    "primary_error": error,
                    "fallback_error": str(fallback_error)
                }
            )

    def validate_model_available(self, model_name: str) -> bool:
        """
        Check if a specific model is available.

        Args:
            model_name: Name of model to check

        Returns:
            True if model is available, False otherwise
        """
        try:
            available_models = self.list_models()
            return model_name in available_models
        except OllamaServiceError:
            return False
