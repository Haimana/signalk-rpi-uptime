#!/usr/bin/env node

/**
 * Ollama Proxy Server pentru Cursor AI
 * 
 * Acest server proxy convertește cererile OpenAI-compatible de la Cursor AI
 * în cereri pentru serverul local Ollama.
 * 
 * Utilizare:
 *   1. Asigură-te că Ollama rulează local (http://localhost:11434)
 *   2. Pornește acest proxy: node ollama-proxy.js
 *   3. Configurează Cursor să folosească http://localhost:3000 ca endpoint
 */

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || 'llama2';

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

/**
 * Convertește formatul OpenAI în format Ollama
 */
function convertOpenAIToOllama(openAIRequest) {
  const {
    model,
    messages,
    temperature = 0.7,
    max_tokens,
    stream = false
  } = openAIRequest;

  // Extrage numele modelului (elimină prefix-ul "gpt-" dacă există)
  const ollamaModel = model && model.startsWith('gpt-') 
    ? model.replace('gpt-', '') 
    : (model || DEFAULT_MODEL);

  // Convertește mesajele în format Ollama
  const prompt = messages
    .map(msg => {
      const role = msg.role === 'assistant' ? 'Assistant' : 
                   msg.role === 'user' ? 'User' : 
                   msg.role === 'system' ? 'System' : msg.role;
      return `${role}: ${msg.content}`;
    })
    .join('\n') + '\nAssistant:';

  return {
    model: ollamaModel,
    prompt: prompt,
    stream: stream,
    options: {
      temperature: temperature,
      num_predict: max_tokens || 2048
    }
  };
}

/**
 * Endpoint pentru chat completions (OpenAI-compatible)
 */
app.post('/v1/chat/completions', async (req, res) => {
  try {
    const openAIRequest = req.body;
    const ollamaRequest = convertOpenAIToOllama(openAIRequest);

    console.log(`Forwarding request to Ollama model: ${ollamaRequest.model}`);

    if (ollamaRequest.stream) {
      // Streaming response
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      try {
        const ollamaResponse = await axios.post(
          `${OLLAMA_BASE_URL}/api/generate`,
          ollamaRequest,
          { responseType: 'stream' }
        );

        ollamaResponse.data.on('data', (chunk) => {
          const data = chunk.toString();
          const lines = data.split('\n').filter(line => line.trim());
          
          for (const line of lines) {
            try {
              const parsed = JSON.parse(line);
              if (parsed.response) {
                const openAIChunk = {
                  id: `chatcmpl-${Date.now()}`,
                  object: 'chat.completion.chunk',
                  created: Math.floor(Date.now() / 1000),
                  model: openAIRequest.model || DEFAULT_MODEL,
                  choices: [{
                    index: 0,
                    delta: { content: parsed.response },
                    finish_reason: parsed.done ? 'stop' : null
                  }]
                };
                res.write(`data: ${JSON.stringify(openAIChunk)}\n\n`);
              }
              if (parsed.done) {
                res.write('data: [DONE]\n\n');
                res.end();
              }
            } catch (e) {
              // Ignore parse errors for incomplete chunks
            }
          }
        });

        ollamaResponse.data.on('end', () => {
          res.end();
        });

        ollamaResponse.data.on('error', (error) => {
          console.error('Ollama stream error:', error);
          res.end();
        });
      } catch (error) {
        console.error('Error forwarding to Ollama:', error.message);
        res.status(500).json({
          error: {
            message: `Ollama error: ${error.message}`,
            type: 'ollama_error'
          }
        });
      }
    } else {
      // Non-streaming response
      const ollamaResponse = await axios.post(
        `${OLLAMA_BASE_URL}/api/generate`,
        ollamaRequest
      );

      const openAIResponse = {
        id: `chatcmpl-${Date.now()}`,
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: openAIRequest.model || DEFAULT_MODEL,
        choices: [{
          index: 0,
          message: {
            role: 'assistant',
            content: ollamaResponse.data.response
          },
          finish_reason: 'stop'
        }],
        usage: {
          prompt_tokens: 0, // Ollama nu returnează aceste valori
          completion_tokens: 0,
          total_tokens: 0
        }
      };

      res.json(openAIResponse);
    }
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({
      error: {
        message: error.message,
        type: 'internal_error'
      }
    });
  }
});

/**
 * Endpoint pentru listarea modelelor disponibile
 */
app.get('/v1/models', async (req, res) => {
  try {
    const ollamaResponse = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    const models = ollamaResponse.data.models.map(m => ({
      id: m.name,
      object: 'model',
      created: Math.floor(Date.now() / 1000),
      owned_by: 'ollama'
    }));

    res.json({
      object: 'list',
      data: models
    });
  } catch (error) {
    console.error('Error fetching models:', error);
    res.status(500).json({
      error: {
        message: `Failed to fetch Ollama models: ${error.message}`,
        type: 'ollama_error'
      }
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'ollama-proxy' });
});

/**
 * Verifică conexiunea cu Ollama
 */
app.get('/check-ollama', async (req, res) => {
  try {
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    res.json({
      status: 'connected',
      ollama_url: OLLAMA_BASE_URL,
      models_available: response.data.models.length
    });
  } catch (error) {
    res.status(500).json({
      status: 'disconnected',
      ollama_url: OLLAMA_BASE_URL,
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Ollama Proxy Server rulează pe portul ${PORT}`);
  console.log(`📡 Conectat la Ollama: ${OLLAMA_BASE_URL}`);
  console.log(`\n📝 Endpoints disponibile:`);
  console.log(`   POST   /v1/chat/completions - Chat completions`);
  console.log(`   GET    /v1/models - Listează modelele disponibile`);
  console.log(`   GET    /health - Health check`);
  console.log(`   GET    /check-ollama - Verifică conexiunea cu Ollama`);
  console.log(`\n💡 Configurează Cursor să folosească: http://localhost:${PORT}\n`);
});
