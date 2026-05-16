import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings
from app.core.errors import (
    APIError,
    api_error_handler,
    http_exception_handler,
    unhandled_exception_handler,
    validation_exception_handler,
)
from app.core.logging import configure_logging
from app.db.mongodb import mongodb
from app.services.indexing_service import indexing_service

configure_logging()


@asynccontextmanager
async def lifespan(_: FastAPI):
    await mongodb.connect()

    try:
        indexed = await indexing_service.index_all_unprocessed()
        if indexed:
            logger = logging.getLogger(__name__)
            logger.info("Indexed %d unprocessed chunks on startup.", indexed)
    except Exception:
        logger = logging.getLogger(__name__)
        logger.warning("Background indexing on startup failed.")

    try:
        yield
    finally:
        await mongodb.disconnect()


def create_application() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        debug=settings.app_debug,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.backend_cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.add_exception_handler(APIError, api_error_handler)
    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)

    app.include_router(api_router)
    return app


app = create_application()
