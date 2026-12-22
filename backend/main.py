"""
SA-11 Studio — FastAPI Backend for Active Filter Design & Audio DSP
Run: uvicorn main:app --reload --port 8000
"""

from __future__ import annotations

import logging
import math
import os
import wave
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator
from starlette.concurrency import run_in_threadpool

from dsp_engine import (
    ApproximationType,
    CircuitTopology,
    FilterResponseType,
    design_active_filter,
    get_sa11_presets,
    process_wav_audio,
)

logger = logging.getLogger("sa11.dsp")
MAX_WAV_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB hard cap to prevent OOM DoS
UPLOAD_CHUNK_BYTES = 1024 * 1024

app = FastAPI(
    title="SA-11 Studio Active Filter & DSP API",
    version="1.0.0",
    description="Python + SciPy Active Filter Design & Audio Signal Processing Engine for Casio SA-11",
)

DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


def get_cors_origins() -> list[str]:
    """Read comma-separated CORS_ORIGINS env var, falling back to local dev origins."""
    raw = os.getenv("CORS_ORIGINS", "").strip()
    if not raw:
        return list(DEFAULT_CORS_ORIGINS)
    parsed = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return parsed or list(DEFAULT_CORS_ORIGINS)


app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class FilterDesignRequest(BaseModel):
    approx: ApproximationType = "butterworth"
    ftype: FilterResponseType = "lowpass"
    order: int = Field(default=4, ge=1, le=8)
    fc: float = Field(default=2200.0, gt=5.0, lt=22000.0)
    fc_high: Optional[float] = Field(default=None, gt=10.0, lt=23000.0)
    rp: float = Field(default=0.5, gt=0.01, le=10.0)
    rs: float = Field(default=40.0, gt=5.0, le=120.0)
    fs: float = Field(default=48000.0, ge=8000.0, le=192000.0)
    topology: CircuitTopology = "sallen-key"
    c_base_nf: float = Field(default=10.0, gt=0.1, le=10000.0)

    @model_validator(mode="after")
    def validate_frequencies(self) -> "FilterDesignRequest":
        numeric_fields = (self.fc, self.rp, self.rs, self.fs, self.c_base_nf)
        if not all(math.isfinite(v) for v in numeric_fields):
            raise ValueError("All numeric filter parameters must be finite.")
        if self.fc_high is not None and not math.isfinite(self.fc_high):
            raise ValueError("fc_high must be finite.")
        if self.fc >= self.fs * 0.48:
            raise ValueError("Cutoff frequency fc must be below 48% of sample rate fs.")
        if self.ftype in ("bandpass", "bandstop") and self.fc_high is not None:
            if self.fc_high <= self.fc:
                raise ValueError("fc_high must be strictly greater than fc for bandpass/bandstop.")
            if self.fc_high >= self.fs * 0.49:
                raise ValueError("fc_high must be below 49% of sample rate fs.")
        return self


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "engine": "scipy.signal", "keyboard": "Casio SA-11 (32 keys, F3-C6)"}


@app.get("/api/dsp/presets")
def presets() -> dict:
    return {"presets": get_sa11_presets()}


@app.post("/api/dsp/design-filter")
def design_filter(req: FilterDesignRequest) -> dict:
    try:
        return design_active_filter(
            approx=req.approx,
            ftype=req.ftype,
            order=req.order,
            fc=req.fc,
            fc_high=req.fc_high,
            rp=req.rp,
            rs=req.rs,
            fs=req.fs,
            topology=req.topology,
            c_base_nf=req.c_base_nf,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected error in design_filter")
        raise HTTPException(status_code=500, detail="Internal filter design error.") from exc


@app.post("/api/dsp/process-wav")
async def process_wav(
    file: UploadFile = File(...),
    approx: ApproximationType = Form("bessel"),
    ftype: FilterResponseType = Form("lowpass"),
    order: int = Form(4, ge=1, le=8),
    fc: float = Form(5500.0, gt=5.0, lt=22000.0),
    fc_high: Optional[float] = Form(None, gt=10.0, lt=23000.0),
    rp: float = Form(0.5, gt=0.01, le=10.0),
    rs: float = Form(40.0, gt=5.0, le=120.0),
    remove_50hz_hum: bool = Form(True),
    remove_dc_offset: bool = Form(True),
    noise_gate_db: float = Form(-48.0, ge=-120.0, le=0.0),
    normalize_peak: bool = Form(True),
) -> dict:
    try:
        if not all(math.isfinite(v) for v in (fc, rp, rs, noise_gate_db)):
            raise HTTPException(status_code=400, detail="Numeric parameters must be finite.")
        if fc_high is not None and not math.isfinite(fc_high):
            raise HTTPException(status_code=400, detail="fc_high must be finite.")
        if ftype in ("bandpass", "bandstop") and fc_high is not None and fc_high <= fc:
            raise HTTPException(status_code=400, detail="fc_high must be greater than fc.")

        chunks: list[bytes] = []
        total_bytes = 0
        while True:
            chunk = await file.read(UPLOAD_CHUNK_BYTES)
            if not chunk:
                break
            total_bytes += len(chunk)
            if total_bytes > MAX_WAV_UPLOAD_BYTES:
                raise HTTPException(
                    status_code=413,
                    detail=f"WAV file exceeds maximum allowed size ({MAX_WAV_UPLOAD_BYTES // (1024 * 1024)} MB).",
                )
            chunks.append(chunk)

        if total_bytes == 0:
            raise HTTPException(status_code=400, detail="Uploaded WAV file is empty.")

        wav_bytes = b"".join(chunks)
        return await run_in_threadpool(
            process_wav_audio,
            wav_bytes=wav_bytes,
            approx=approx,
            ftype=ftype,
            order=order,
            fc=fc,
            fc_high=fc_high,
            rp=rp,
            rs=rs,
            remove_50hz_hum=remove_50hz_hum,
            remove_dc_offset=remove_dc_offset,
            noise_gate_db=noise_gate_db,
            normalize_peak=normalize_peak,
        )
    except HTTPException:
        raise
    except (ValueError, wave.Error) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected error in process_wav")
        raise HTTPException(status_code=500, detail="Internal audio processing error.") from exc
    finally:
        await file.close()
