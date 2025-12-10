#!/bin/bash

# Script de pornire rapidă pentru Ollama Proxy

echo "🚀 Pornire Ollama Proxy pentru Cursor AI..."
echo ""

# Verifică dacă Ollama rulează
echo "📡 Verificare conexiune Ollama..."
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ Ollama este activ și rulează"
else
    echo "⚠️  Ollama nu răspunde la http://localhost:11434"
    echo "   Asigură-te că Ollama rulează: ollama serve"
    echo ""
    read -p "Continui oricum? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo "🔧 Configurare:"
echo "   Port: ${PORT:-3000}"
echo "   Ollama URL: ${OLLAMA_BASE_URL:-http://localhost:11434}"
echo "   Model implicit: ${DEFAULT_MODEL:-llama2}"
echo ""

# Pornește proxy-ul
node ollama-proxy.js
