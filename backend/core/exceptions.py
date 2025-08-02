from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import structlog
from typing import Any

logger = structlog.get_logger()

class CloudProviderError(Exception):
    """Base exception for cloud provider errors"""
    def __init__(self, provider: str, message: str):
        self.provider = provider
        self.message = message
        super().__init__(f"{provider}: {message}")

class AWSError(CloudProviderError):
    """AWS specific errors"""
    def __init__(self, message: str):
        super().__init__("AWS", message)

class GCPError(CloudProviderError):
    """GCP specific errors"""
    def __init__(self, message: str):
        super().__init__("GCP", message)

class AzureError(CloudProviderError):
    """Azure specific errors"""
    def __init__(self, message: str):
        super().__init__("Azure", message)

class ExternalServiceError(Exception):
    """External service integration errors"""
    def __init__(self, service: str, message: str):
        self.service = service
        self.message = message
        super().__init__(f"{service}: {message}")

def setup_exception_handlers(app: FastAPI) -> None:
    """Setup global exception handlers"""
    
    @app.exception_handler(CloudProviderError)
    async def cloud_provider_exception_handler(request: Request, exc: CloudProviderError):
        logger.error(
            "Cloud provider error",
            provider=exc.provider,
            error=exc.message,
            path=request.url.path
        )
        return JSONResponse(
            status_code=503,
            content={
                "error": "Cloud Provider Error",
                "message": f"{exc.provider} service unavailable: {exc.message}",
                "provider": exc.provider
            }
        )
    
    @app.exception_handler(ExternalServiceError)
    async def external_service_exception_handler(request: Request, exc: ExternalServiceError):
        logger.error(
            "External service error",
            service=exc.service,
            error=exc.message,
            path=request.url.path
        )
        return JSONResponse(
            status_code=503,
            content={
                "error": "External Service Error",
                "message": f"{exc.service} service unavailable: {exc.message}",
                "service": exc.service
            }
        )
    
    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        logger.warning(
            "Request validation error",
            errors=exc.errors(),
            path=request.url.path
        )
        return JSONResponse(
            status_code=422,
            content={
                "error": "Validation Error",
                "message": "Invalid request data",
                "details": exc.errors()
            }
        )
    
    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException):
        logger.warning(
            "HTTP exception",
            status_code=exc.status_code,
            detail=exc.detail,
            path=request.url.path
        )
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": "HTTP Error",
                "message": exc.detail,
                "status_code": exc.status_code
            }
        )
    
    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        logger.error(
            "Unhandled exception",
            error=str(exc),
            error_type=type(exc).__name__,
            path=request.url.path,
            exc_info=True
        )
        return JSONResponse(
            status_code=500,
            content={
                "error": "Internal Server Error",
                "message": "An unexpected error occurred",
                "type": type(exc).__name__
            }
        )