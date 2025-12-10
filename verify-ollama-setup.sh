#!/bin/bash

# Script de verificare configurație Ollama pentru Cursor AI
# Folosește: bash verify-ollama-setup.sh

echo "=========================================="
echo "Verificare Configurație Ollama pentru Cursor AI"
echo "=========================================="
echo ""

# Verifică dacă Ollama este instalat
echo "1. Verificare instalare Ollama..."
if command -v ollama &> /dev/null; then
    echo "   ✓ Ollama este instalat"
    OLLAMA_VERSION=$(ollama --version 2>&1 | head -n 1)
    echo "   Versiune: $OLLAMA_VERSION"
else
    echo "   ✗ Ollama NU este instalat"
    echo "   Instalează Ollama de la: https://ollama.com/download"
    exit 1
fi
echo ""

# Verifică dacă serverul Ollama rulează
echo "2. Verificare server Ollama..."
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "   ✓ Serverul Ollama rulează pe http://localhost:11434"
else
    echo "   ✗ Serverul Ollama NU rulează"
    echo "   Pornește serverul cu: ollama serve"
    exit 1
fi
echo ""

# Listează modelele disponibile
echo "3. Modele disponibile în Ollama:"
MODELS=$(ollama list 2>/dev/null | tail -n +2 | awk '{print $1}')
if [ -z "$MODELS" ]; then
    echo "   ⚠ Nu există modele instalate"
    echo "   Descarcă un model cu: ollama pull llama2"
else
    echo "$MODELS" | while read -r model; do
        if [ ! -z "$model" ]; then
            echo "   ✓ $model"
        fi
    done
fi
echo ""

# Testează un model (dacă există)
echo "4. Testare model..."
if [ ! -z "$MODELS" ]; then
    FIRST_MODEL=$(echo "$MODELS" | head -n 1 | awk '{print $1}')
    if [ ! -z "$FIRST_MODEL" ]; then
        echo "   Testare model: $FIRST_MODEL"
        TEST_RESPONSE=$(ollama run "$FIRST_MODEL" "test" --verbose 2>&1 | head -n 5)
        if echo "$TEST_RESPONSE" | grep -q "error\|Error\|ERROR"; then
            echo "   ⚠ Modelul are probleme"
        else
            echo "   ✓ Modelul funcționează"
        fi
    fi
else
    echo "   ⚠ Nu există modele pentru testare"
fi
echo ""

# Verifică configurația Cursor (dacă există)
echo "5. Verificare configurație Cursor..."
CURSOR_CONFIG="$HOME/.config/Cursor/User/settings.json"
if [ -f "$CURSOR_CONFIG" ]; then
    echo "   ✓ Fișier de configurare găsit: $CURSOR_CONFIG"
    if grep -q "ollama\|localhost:11434" "$CURSOR_CONFIG" 2>/dev/null; then
        echo "   ✓ Configurație Ollama detectată în settings.json"
    else
        echo "   ⚠ Configurație Ollama NU este găsită în settings.json"
        echo "   Adaugă configurația manual sau folosește UI-ul Cursor"
    fi
else
    echo "   ⚠ Fișier de configurare Cursor nu a fost găsit"
    echo "   Configurarea se face prin UI-ul Cursor (Ctrl+,)"
fi
echo ""

# Rezumat
echo "=========================================="
echo "Rezumat:"
echo "=========================================="
echo "Endpoint Ollama: http://localhost:11434"
echo ""
echo "Pentru a configura Cursor:"
echo "1. Deschide Cursor Settings (Ctrl+,)"
echo "2. Caută 'AI Model' sau 'Model'"
echo "3. Setează endpoint: http://localhost:11434"
echo "4. Selectează un model din lista de mai sus"
echo ""
echo "Sau adaugă în settings.json:"
echo '{'
echo '  "cursor.ai.model": "ollama/llama2",'
echo '  "cursor.ai.apiEndpoint": "http://localhost:11434"'
echo '}'
echo ""
