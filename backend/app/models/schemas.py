"""
Pydantic models for API request and response validation.
Follows the schema defined in US-BE-001.
"""
from typing import Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


# Request Models
class AnalyzeRequest(BaseModel):
    """Request model for image analysis endpoint."""

    image: str = Field(
        ...,
        description="Base64 encoded image string",
        min_length=1
    )
    prompt: str = Field(
        ...,
        description="Text prompt for image analysis",
        min_length=1,
        max_length=1000
    )
    model: Optional[str] = Field(
        None,
        description="Optional model name to use for analysis"
    )


# Response Models
class AnalysisData(BaseModel):
    """Data contained in successful analysis response."""

    model_config = ConfigDict(protected_namespaces=())

    description: str = Field(..., description="AI generated description")
    model_used: str = Field(..., description="Name of the model used")
    processing_time: float = Field(..., description="Processing time in seconds")
    timestamp: datetime = Field(..., description="Response timestamp")


class SuccessResponse(BaseModel):
    """Standard success response structure."""

    status: str = Field(default="success", description="Response status")
    data: AnalysisData = Field(..., description="Analysis result data")


class ErrorDetail(BaseModel):
    """Error details structure."""

    code: str = Field(..., description="Error code")
    message: str = Field(..., description="Human readable error message")
    details: Dict[str, Any] = Field(
        default_factory=dict,
        description="Additional error details"
    )


class ErrorResponse(BaseModel):
    """Standard error response structure."""

    status: str = Field(default="error", description="Response status")
    error: ErrorDetail = Field(..., description="Error information")


# Health Check Models
class HealthResponse(BaseModel):
    """Health check response model."""

    model_config = ConfigDict(protected_namespaces=())

    status: str = Field(..., description="Overall health status")
    model_status: str = Field(..., description="AI model availability status")
    version: str = Field(..., description="Application version")
    timestamp: datetime = Field(..., description="Health check timestamp")
