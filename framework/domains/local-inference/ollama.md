# Local Inference — Ollama

## Status: Active

## Endpoint

```
http://localhost:11434
```

Ollama runs as a background service on Windows startup.
No authentication required for local calls.

---

## Hardware

| Component | Spec |
|---|---|
| GPU | NVIDIA GTX 1060 Max-Q |
| VRAM | 4GB |
| RAM | 16GB |
| CUDA | Active |
| Observed speed | ~35 tokens/sec (llama3.2:3b) |

---

## Installed Models

| Model | Size | Location | Best For |
|---|---|---|---|
| llama3.2:3b | 2.0GB | E:\Ollama\models | Routing, summarization, classification, simple Q&A |

---

## Configuration

| Variable | Value |
|---|---|
| `OLLAMA_MODELS` | `E:\Ollama\models` |
| `OLLAMA_HOST` | `127.0.0.1:11434` (default) |
| `OLLAMA_MAX_LOADED_MODELS` | `1` (4GB VRAM limit) |

---

## API Reference

### Generate (single response)

```python
import requests

response = requests.post("http://localhost:11434/api/generate", json={
    "model": "llama3.2:3b",
    "prompt": "Your prompt here",
    "stream": False
})
print(response.json()["response"])
```

### Chat (conversational)

```python
import requests

response = requests.post("http://localhost:11434/api/chat", json={
    "model": "llama3.2:3b",
    "messages": [
        {"role": "user", "content": "Your message here"}
    ],
    "stream": False
})
print(response.json()["message"]["content"])
```

### List models

```python
import requests
models = requests.get("http://localhost:11434/api/tags").json()
```

### Health check

```python
import requests
healthy = requests.get("http://localhost:11434/").status_code == 200
```

---

## VRAM Limits — Model Guide

| Model | VRAM | Status |
|---|---|---|
| llama3.2:3b | ~2GB | Installed, recommended |
| phi3.5:mini | ~2.3GB | Can install, good alternative |
| llama3.1:8b (Q4) | ~5GB | Exceeds VRAM — CPU offload, slow |
| Any 70B+ | N/A | Not feasible on this hardware |

Only load one model at a time.

---

## Operational Notes

- Ollama starts automatically with Windows
- First request after idle loads model into VRAM (~2-3 sec delay)
- Subsequent requests are fast (~35 tok/sec)
- Restart command if unresponsive:

```powershell
Stop-Process -Name "ollama" -ErrorAction SilentlyContinue
Start-Process "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe"
```
