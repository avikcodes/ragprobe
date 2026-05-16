from fastapi import APIRouter

from app.schemas.health import DatabaseHealthResponse, HealthResponse
from app.services.health_service import HealthService

router = APIRouter()


@router.get("", response_model=HealthResponse, summary="Application health check")
async def health_check() -> HealthResponse:
    return await HealthService.get_application_health()


@router.get("/db", response_model=DatabaseHealthResponse, summary="MongoDB health check")
async def database_health_check() -> DatabaseHealthResponse:
    return await HealthService.get_database_health()
