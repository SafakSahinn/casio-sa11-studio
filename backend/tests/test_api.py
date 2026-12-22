"""API integration tests for SA-11 Studio FastAPI backend."""

from __future__ import annotations

import io
import sys
import wave
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main  # noqa: E402

client = TestClient(main.app)


def _sample_wav_bytes(duration_sec: float = 0.25, fs: int = 44100) -> bytes:
    t = np.arange(int(fs * duration_sec)) / fs
    sig = 0.4 * np.sin(2 * np.pi * 440.0 * t)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(fs)
        pcm = np.clip(np.rint(sig * 32767.0), -32768, 32767).astype(np.int16)
        wf.writeframes(pcm.tobytes())
    return buf.getvalue()


def test_health_and_presets() -> None:
    r = client.get("/api/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["engine"] == "scipy.signal"

    rp = client.get("/api/dsp/presets")
    assert rp.status_code == 200
    assert len(rp.json()["presets"]) >= 4


def test_design_filter_endpoint_valid_and_invalid() -> None:
    ok = client.post(
        "/api/dsp/design-filter",
        json={
            "approx": "bessel",
            "ftype": "lowpass",
            "order": 4,
            "fc": 5800.0,
            "fs": 48000.0,
            "topology": "sallen-key",
            "c_base_nf": 10.0,
        },
    )
    assert ok.status_code == 200
    data = ok.json()
    assert "bode" in data and "sos" in data and "stages" in data

    bad_bp = client.post(
        "/api/dsp/design-filter",
        json={
            "approx": "butterworth",
            "ftype": "bandpass",
            "order": 4,
            "fc": 4000.0,
            "fc_high": 1000.0,
            "fs": 48000.0,
        },
    )
    assert bad_bp.status_code == 422


def test_process_wav_endpoint_valid_empty_and_oversized(monkeypatch) -> None:
    wav_bytes = _sample_wav_bytes()
    r = client.post(
        "/api/dsp/process-wav",
        files={"file": ("take.wav", wav_bytes, "audio/wav")},
        data={
            "approx": "bessel",
            "ftype": "lowpass",
            "order": "4",
            "fc": "5800",
            "remove_50hz_hum": "true",
            "remove_dc_offset": "true",
            "noise_gate_db": "-48",
            "normalize_peak": "true",
        },
    )
    assert r.status_code == 200
    body = r.json()
    assert body["sample_rate"] == 44100
    assert len(body["cleaned_wav_base64"]) > 100

    empty = client.post(
        "/api/dsp/process-wav",
        files={"file": ("empty.wav", b"", "audio/wav")},
    )
    assert empty.status_code == 400

    # Temporarily lower upload cap to test 413 guard quickly without allocating 26 MB
    monkeypatch.setattr(main, "MAX_WAV_UPLOAD_BYTES", 1024)
    oversized = client.post(
        "/api/dsp/process-wav",
        files={"file": ("big.wav", wav_bytes, "audio/wav")},
    )
    assert oversized.status_code == 413


def test_cors_origins_env_parsing(monkeypatch) -> None:
    monkeypatch.delenv("CORS_ORIGINS", raising=False)
    assert main.get_cors_origins() == main.DEFAULT_CORS_ORIGINS

    monkeypatch.setenv("CORS_ORIGINS", "https://example.com, http://127.0.0.1:5173 , ")
    assert main.get_cors_origins() == ["https://example.com", "http://127.0.0.1:5173"]
