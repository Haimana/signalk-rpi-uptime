# Quick Start: Cursor AI cu Ollama Local

## Pași Rapizi (5 minute)

### 1. Instalează Ollama
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Pornește Ollama
```bash
ollama serve
```

### 3. Descarcă un Model
```bash
# Pentru cod (recomandat):
ollama pull codellama

# Sau model generalist:
ollama pull llama2
```

### 4. Configurează Cursor

**Opțiunea A - Prin UI:**
- Apasă `Ctrl+,` pentru Settings
- Caută "AI Model"
- Setează endpoint: `http://localhost:11434`
- Selectează modelul descărcat

**Opțiunea B - Prin settings.json:**
- `Ctrl+Shift+P` → "Preferences: Open User Settings (JSON)"
- Adaugă:
```json
{
  "cursor.ai.model": "ollama/codellama",
  "cursor.ai.apiEndpoint": "http://localhost:11434"
}
```

### 5. Verifică
- Rulează scriptul: `bash verify-ollama-setup.sh`
- Sau testează în Cursor: `Ctrl+K` pe un cod selectat

## Modele Recomandate

| Model | Utilizare | Comandă |
|-------|-----------|---------|
| `codellama` | Programare (cel mai bun) | `ollama pull codellama` |
| `deepseek-coder` | Generare cod | `ollama pull deepseek-coder` |
| `mistral` | Cod + text | `ollama pull mistral` |
| `llama2` | Generalist | `ollama pull llama2` |

## Troubleshooting Rapid

**Ollama nu rulează?**
```bash
ollama serve
```

**Modelul nu este găsit?**
```bash
ollama list          # Vezi modelele disponibile
ollama pull <nume>   # Descarcă modelul
```

**Cursor nu se conectează?**
- Verifică: `curl http://localhost:11434/api/tags`
- Asigură-te că Ollama rulează în background

## Resurse

- Ghid complet: `CURSOR_OLLAMA_SETUP.md`
- Script verificare: `verify-ollama-setup.sh`
- [Documentația Ollama](https://github.com/ollama/ollama)
