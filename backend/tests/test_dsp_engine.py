"""Unit tests for SA-11 Studio Python/SciPy DSP engine."""

from __future__ import annotations

import base64
import io
import math
import sys
import wave
from pathlib import Path

import numpy as np
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from dsp_engine import design_active_filter, get_sa11_presets, process_wav_audio  # noqa: E402


def _make_pcm16_wav(samples: np.ndarray, fs: int = 44100, channels: int = 1) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(2)
        wf.setframerate(fs)
        pcm = np.clip(np.rint(samples * 32767.0), -32768, 32767).astype(np.int16)
        wf.writeframes(pcm.tobytes())
    return buf.getvalue()


@pytest.mark.parametrize("approx", ["butterworth", "cheby1", "cheby2", "ellip", "bessel"])
@pytest.mark.parametrize("ftype", ["lowpass", "highpass"])
def test_design_active_filter_all_approximations(approx: str, ftype: str) -> None:
    res = design_active_filter(
        approx=approx,
        ftype=ftype,
        order=4,
        fc=2400.0,
        rp=0.5,
        rs=40.0,
        fs=48000.0,
        topology="sallen-key",
        c_base_nf=10.0,
    )
    assert res["params"]["approx"] == approx
    assert res["params"]["ftype"] == ftype
    assert len(res["bode"]["freqs"]) > 50
    assert len(res["sos"]) >= 2
    assert len(res["s_plane"]["poles"]) >= 2
    assert isinstance(res["s_plane"]["zeros"], list)
    assert math.isfinite(res["s_plane"]["gain"])
    assert len(res["stages"]) >= 2
    assert all(math.isfinite(m) for m in res["bode"]["mag_db"])


def test_design_active_filter_bandpass_and_mfb() -> None:
    res = design_active_filter(
        approx="butterworth",
        ftype="bandpass",
        order=4,
        fc=300.0,
        fc_high=3200.0,
        fs=48000.0,
        topology="mfb",
        c_base_nf=10.0,
    )
    assert res["params"]["topology"] == "mfb"
    assert len(res["stages"]) >= 2


def test_design_active_filter_rejects_invalid_bandpass() -> None:
    with pytest.raises(ValueError):
        design_active_filter(
            approx="butterworth",
            ftype="bandpass",
            order=4,
            fc=3000.0,
            fc_high=1200.0,
            fs=48000.0,
        )


def test_process_wav_removes_50hz_hum_and_preserves_note() -> None:
    fs = 44100
    t = np.arange(fs) / fs
    # 440 Hz A4 note + strong 50 Hz mains hum + DC offset
    sig = 0.25 + 0.35 * np.sin(2 * np.pi * 440.0 * t) + 0.30 * np.sin(2 * np.pi * 50.0 * t)
    wav_bytes = _make_pcm16_wav(sig, fs=fs, channels=1)

    res = process_wav_audio(
        wav_bytes=wav_bytes,
        approx="bessel",
        ftype="lowpass",
        order=4,
        fc=5500.0,
        remove_50hz_hum=True,
        remove_dc_offset=True,
        noise_gate_db=-60.0,
        normalize_peak=True,
    )
    assert res["sample_rate"] == fs
    assert abs(res["duration_sec"] - 1.0) < 0.02
    cleaned_bytes = base64.b64decode(res["cleaned_wav_base64"])
    with wave.open(io.BytesIO(cleaned_bytes), "rb") as wf:
        assert wf.getnchannels() == 1
        assert wf.getframerate() == fs
        cleaned = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0

    # Verify DC offset is eliminated
    assert abs(float(np.mean(cleaned))) < 0.02

    # Verify 50 Hz hum is strongly attenuated relative to 440 Hz signal in steady state
    # (trim start/end 0.25 s to avoid Q=30 notch edge transients on a 1 s clip)
    steady = cleaned[fs // 4 : (3 * fs) // 4] * np.hanning(fs // 2)
    spec = np.abs(np.fft.rfft(steady))
    freqs = np.fft.rfftfreq(len(steady), d=1.0 / fs)
    amp_50 = float(spec[np.argmin(np.abs(freqs - 50.0))])
    amp_440 = float(spec[np.argmin(np.abs(freqs - 440.0))])
    assert amp_440 > amp_50 * 15.0


def test_process_wav_stereo_downmix_and_invalid_rejected() -> None:
    fs = 44100
    t = np.arange(fs // 2) / fs
    mono = 0.4 * np.sin(2 * np.pi * 261.63 * t)
    stereo = np.column_stack([mono, mono]).reshape(-1)
    wav_bytes = _make_pcm16_wav(stereo, fs=fs, channels=2)

    res = process_wav_audio(wav_bytes=wav_bytes, noise_gate_db=-95.0)
    assert abs(res["duration_sec"] - 0.5) < 0.02

    with pytest.raises((ValueError, wave.Error)):
        process_wav_audio(wav_bytes=b"not-a-valid-wav-file")


def test_sa11_presets_non_empty() -> None:
    presets = get_sa11_presets()
    assert len(presets) >= 4
    for p in presets:
        assert "id" in p and "name" in p and "approx" in p


def test_fastapi_endpoints_smoke() -> None:
    from fastapi.testclient import TestClient

    from main import app

    client = TestClient(app)

    r_health = client.get("/api/health")
    assert r_health.status_code == 200
    assert r_health.json()["status"] == "ok"

    r_presets = client.get("/api/dsp/presets")
    assert r_presets.status_code == 200
    assert len(r_presets.json()["presets"]) >= 4

    r_design = client.post(
        "/api/dsp/design-filter",
        json={"approx": "butterworth", "ftype": "lowpass", "order": 4, "fc": 2200.0},
    )
    assert r_design.status_code == 200
    body = r_design.json()
    assert len(body["s_plane"]["poles"]) >= 2

    r_invalid = client.post(
        "/api/dsp/design-filter",
        json={"approx": "butterworth", "ftype": "bandpass", "order": 4, "fc": 3000.0, "fc_high": 1200.0},
    )
    assert r_invalid.status_code in (400, 422)
