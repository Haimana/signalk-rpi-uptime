# Configurare Cursor AI cu Ollama Local

Acest ghid explică cum să configurezi Cursor AI să folosească modele AI care rulează pe serverul local Ollama.

## Cerințe Preliminare

1. **Instalează Ollama** pe sistemul tău local:
   ```bash
   # Linux/macOS
   curl -fsSL https://ollama.com/install.sh | sh
   
   # Sau descarcă de la: https://ollama.com/download
   ```

2. **Verifică că Ollama rulează**:
   ```bash
   ollama serve
   ```

3. **Descarcă un model** (de exemplu, llama2, codellama, mistral):
   ```bash
   ollama pull llama2
   # sau
   ollama pull codellama
   # sau
   ollama pull mistral
   ```

## Configurare în Cursor

### Metoda 1: Configurare prin Settings UI

1. Deschide Cursor
2. Apasă `Ctrl+,` (sau `Cmd+,` pe macOS) pentru a deschide Settings
3. Caută "AI" sau "Model" în bara de căutare
4. În secțiunea "AI Model", selectează "Custom" sau "Local"
5. Configurează URL-ul API-ului Ollama:
   - **URL**: `http://localhost:11434`
   - **Model**: Numele modelului descărcat (ex: `llama2`, `codellama`, `mistral`)

### Metoda 2: Configurare prin settings.json

1. Deschide Command Palette: `Ctrl+Shift+P` (sau `Cmd+Shift+P` pe macOS)
2. Caută și selectează: "Preferences: Open User Settings (JSON)"
3. Adaugă următoarele configurații:

```json
{
  "cursor.ai.model": "ollama/llama2",
  "cursor.ai.apiEndpoint": "http://localhost:11434",
  "cursor.ai.provider": "ollama"
}
```

### Metoda 3: Variabile de Mediu

Poți configura Cursor prin variabile de mediu:

```bash
export CURSOR_AI_ENDPOINT="http://localhost:11434"
export CURSOR_AI_MODEL="llama2"
```

## Verificare Configurare

### Testează conexiunea cu Ollama

1. Verifică că Ollama rulează:
   ```bash
   curl http://localhost:11434/api/tags
   ```

2. Testează un model:
   ```bash
   ollama run llama2 "Hello, how are you?"
   ```

### Testează în Cursor

1. Deschide un fișier de cod
2. Selectează cod și apasă `Ctrl+K` pentru a deschide Cursor AI
3. Încearcă o comandă simplă: "Explică acest cod"
4. Dacă funcționează, vei vedea răspunsul generat de modelul local

## Modele Recomandate pentru Cod

Pentru cea mai bună experiență cu programare, recomandăm:

- **codellama** - Specializat pentru cod
  ```bash
  ollama pull codellama
  ```

- **deepseek-coder** - Excelent pentru generare de cod
  ```bash
  ollama pull deepseek-coder
  ```

- **mistral** - Bun echilibru între cod și text
  ```bash
  ollama pull mistral
  ```

- **llama2** - Model generalist, bun pentru început
  ```bash
  ollama pull llama2
  ```

## Configurare Avansată

### Folosirea unui model specific în .cursorrules

Poți crea un fișier `.cursorrules` în root-ul proiectului pentru a specifica preferințe:

```
# .cursorrules
Folosește modelul Ollama local pentru toate sugestiile.
Model preferat: codellama
Endpoint: http://localhost:11434
```

### Configurare pentru Proiect Specific

În `settings.json` al workspace-ului (`.vscode/settings.json`):

```json
{
  "cursor.ai.model": "ollama/codellama",
  "cursor.ai.apiEndpoint": "http://localhost:11434"
}
```

## Troubleshooting

### Problema: Cursor nu se conectează la Ollama

**Soluție:**
1. Verifică că Ollama rulează: `ollama serve`
2. Verifică portul: `curl http://localhost:11434/api/tags`
3. Verifică firewall-ul dacă folosești un port diferit

### Problema: Modelul nu este găsit

**Soluție:**
1. Listează modelele disponibile: `ollama list`
2. Asigură-te că ai descărcat modelul: `ollama pull <nume-model>`
3. Verifică numele modelului în configurarea Cursor

### Problema: Răspunsuri lente

**Soluție:**
1. Folosește un model mai mic (ex: `llama2:7b` în loc de `llama2:13b`)
2. Verifică resursele sistemului (CPU/RAM)
3. Consideră folosirea GPU dacă este disponibil

## Note Importante

- Modelele locale rulează pe hardware-ul tău, deci performanța depinde de resursele sistemului
- Primul apel poate fi mai lent (modelul se încarcă în memorie)
- Modelele mai mari necesită mai multă RAM
- Pentru cea mai bună performanță, folosește GPU dacă este disponibil

## Resurse Suplimentare

- [Documentația Ollama](https://github.com/ollama/ollama)
- [Lista modelelor disponibile](https://ollama.com/library)
- [Documentația Cursor AI](https://cursor.sh/docs)
