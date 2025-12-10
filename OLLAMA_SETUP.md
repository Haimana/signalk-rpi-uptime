# Configurare Cursor AI cu Ollama Local

Acest ghid te ajută să configurezi Cursor AI să folosească modele AI care rulează local pe serverul Ollama.

## Cerințe Preliminare

1. **Ollama instalat și pornit**
   ```bash
   # Verifică dacă Ollama rulează
   curl http://localhost:11434/api/tags
   
   # Dacă nu rulează, pornește Ollama
   ollama serve
   ```

2. **Modele descărcate în Ollama**
   ```bash
   # Descarcă un model (exemplu: llama2)
   ollama pull llama2
   
   # Sau alte modele populare:
   ollama pull mistral
   ollama pull codellama
   ollama pull phi
   ```

## Instalare și Configurare

### Pasul 1: Instalează dependențele

```bash
npm install
```

### Pasul 2: Pornește serverul proxy

```bash
npm run start:proxy
```

Sau direct:
```bash
node ollama-proxy.js
```

Serverul va rula pe `http://localhost:3000` (sau portul specificat în variabila de mediu `PORT`).

### Pasul 3: Verifică conexiunea

Deschide în browser sau cu curl:
```bash
curl http://localhost:3000/check-ollama
```

Ar trebui să vezi un răspuns JSON cu statusul conexiunii și modelele disponibile.

### Pasul 4: Configurează Cursor AI

1. **Deschide Cursor Settings** (Ctrl+, sau Cmd+,)

2. **Găsește secțiunea pentru AI/LLM Settings**

3. **Configurează Custom API Endpoint:**
   - **API Base URL**: `http://localhost:3000`
   - **API Key**: Poți lăsa gol sau pune orice valoare (proxy-ul nu verifică API key-ul)
   - **Model**: Numele modelului Ollama pe care vrei să-l folosești (ex: `llama2`, `mistral`, `codellama`)

4. **Salvează setările**

## Variabile de Mediu (Opțional)

Poți configura serverul proxy folosind variabile de mediu:

```bash
# Portul pe care rulează proxy-ul (default: 3000)
PORT=3000

# URL-ul serverului Ollama (default: http://localhost:11434)
OLLAMA_BASE_URL=http://localhost:11434

# Modelul implicit (default: llama2)
DEFAULT_MODEL=llama2
```

Exemplu:
```bash
PORT=3001 OLLAMA_BASE_URL=http://localhost:11434 DEFAULT_MODEL=mistral node ollama-proxy.js
```

## Testare

### Testează endpoint-ul de chat:

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama2",
    "messages": [
      {"role": "user", "content": "Salut! Ce faci?"}
    ],
    "temperature": 0.7
  }'
```

### Listează modelele disponibile:

```bash
curl http://localhost:3000/v1/models
```

## Utilizare în Cursor

După configurare, Cursor AI va folosi automat modelele tale locale Ollama în loc de modelele cloud. 

**Avantaje:**
- ✅ Datele rămân locale (privacy)
- ✅ Nu necesită conexiune la internet pentru AI
- ✅ Control complet asupra modelelor
- ✅ Fără costuri pentru utilizare

**Notă:** Performanța va depinde de hardware-ul tău și de modelul ales. Modelele mai mari necesită mai multă memorie RAM/VRAM.

## Depanare

### Ollama nu răspunde
```bash
# Verifică dacă Ollama rulează
curl http://localhost:11434/api/tags

# Dacă nu răspunde, pornește Ollama
ollama serve
```

### Proxy-ul nu pornește
- Verifică dacă portul 3000 este liber: `lsof -i :3000`
- Schimbă portul folosind variabila de mediu `PORT`

### Cursor nu se conectează
- Verifică că proxy-ul rulează: `curl http://localhost:3000/health`
- Verifică că ai configurat corect URL-ul în Cursor settings
- Verifică firewall-ul local

### Modelul nu este găsit
- Verifică modelele disponibile: `ollama list`
- Asigură-te că ai descărcat modelul: `ollama pull <numele-modelului>`
- Verifică că numele modelului din Cursor settings corespunde cu numele din Ollama

## Modele Recomandate pentru Coding

- **codellama** - Specializat pentru cod
- **mistral** - Bun balans între performanță și dimensiune
- **phi** - Mic și rapid
- **llama2** - General purpose, bine testat

## Suport

Pentru probleme sau întrebări:
1. Verifică logurile serverului proxy
2. Verifică logurile Ollama
3. Testează endpoint-urile manual cu curl
