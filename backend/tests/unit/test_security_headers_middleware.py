from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.testclient import TestClient

from app.core.middleware import SecurityHeadersMiddleware


def test_docs_csp_allows_swagger_assets_without_weakening_api_csp():
    app = FastAPI()
    app.add_middleware(SecurityHeadersMiddleware)

    @app.get("/docs")
    async def docs():
        return HTMLResponse("<html></html>")

    @app.get("/api/test")
    async def api_test():
        return {"ok": True}

    with TestClient(app) as client:
        docs_response = client.get("/docs")
        api_response = client.get("/api/test")

    docs_csp = docs_response.headers["content-security-policy"]
    assert "https://cdn.jsdelivr.net" in docs_csp
    assert "'unsafe-inline'" in docs_csp
    assert api_response.headers["content-security-policy"] == "default-src 'self'"
