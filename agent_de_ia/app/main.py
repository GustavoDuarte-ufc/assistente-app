import os
import secrets

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Depends, Header, HTTPException
from fastapi.responses import FileResponse

from agent_de_ia.app.api_endpoints import (
    messages,
    audio,
    interpretations
)

load_dotenv(
    Path(__file__).resolve().parents[1] / ".env"
)

app = FastAPI(
    title="Agente de Acompanhamento",
    description="API para organização de registros e relatórios diários.",
    version="1.0.0"
)


def autenticar_servico(
    x_internal_api_key: str | None = Header(default=None)
):
    chave = os.getenv("INTERNAL_API_KEY")

    if not chave:
        raise HTTPException(
            status_code=503,
            detail="Serviço não configurado."
        )

    if not x_internal_api_key or not secrets.compare_digest(
        x_internal_api_key.encode(),
        chave.encode()
    ):
        raise HTTPException(
            status_code=401,
            detail="Acesso não autorizado."
        )


app.include_router(
    messages.router,
    prefix="/api/v1",
    tags=["Messages"],
    dependencies=[Depends(autenticar_servico)]
)

app.include_router(
    audio.router,
    prefix="/api/v1",
    tags=["Audio"],
    dependencies=[Depends(autenticar_servico)]
)

app.include_router(
    interpretations.router,
    prefix="/api/v1",
    tags=["Interpretations"],
    dependencies=[Depends(autenticar_servico)]
)


@app.get("/")
def home():
    return {
        "message": "Agente de acompanhamento ativo!",
        "status": "online"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/test", include_in_schema=False)
def test_interface():

    html_path = (
        Path(__file__).resolve().parent
        / "static"
        / "test.html"
    )

    return FileResponse(html_path)