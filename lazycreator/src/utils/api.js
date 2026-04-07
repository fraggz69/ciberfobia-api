// Claude API integration
export async function generateScriptWithClaude({ apiKey, title, niche, prompt, language, duration }) {
  if (!apiKey) throw new Error('Claude API Key no configurada');

  const durationMap = {
    '1min': '1 minuto (aprox. 150-200 palabras)',
    '3min': '3 minutos (aprox. 450-600 palabras)',
    '5min': '5 minutos (aprox. 750-1000 palabras)',
    '10min': '10 minutos (aprox. 1500-2000 palabras)',
  };

  const langInstruction = language === 'es'
    ? 'Escribe el script completamente en español.'
    : 'Write the script completely in English.';

  const systemPrompt = `Eres un experto creador de contenido para YouTube. Tu trabajo es generar scripts engaging, bien estructurados y optimizados para la plataforma. ${langInstruction}`;

  const userPrompt = `Genera un script para un video de YouTube con las siguientes características:
- Título: ${title}
- Nicho: ${niche}
- Descripción/Prompt: ${prompt}
- Duración objetivo: ${durationMap[duration] || duration}

El script debe incluir:
1. Hook inicial poderoso (primeros 5 segundos)
2. Introducción breve
3. Contenido principal estructurado con puntos clave
4. Call to action al final (suscribirse, like, comentar)

Formato: Texto corrido listo para narrar, sin corchetes de producción. Solo el texto que se va a decir.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-calls': 'true',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Claude API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

// Ciberfobia API integration
export async function callCiberfobiaAPI({ baseUrl, apiKey, endpoint, payload }) {
  if (!apiKey) throw new Error('Ciberfobia API Key no configurada');
  if (!baseUrl) throw new Error('Ciberfobia API URL no configurada');

  const url = `${baseUrl.replace(/\/$/, '')}${endpoint}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || err.detail || `API error: ${response.status}`);
  }

  return response.json();
}

// Generate music via Ciberfobia
export async function generateMusic({ baseUrl, apiKey, trackName, genre, mood, lyrics }) {
  return callCiberfobiaAPI({
    baseUrl,
    apiKey,
    endpoint: '/v1/audio/generate',
    payload: {
      name: trackName,
      genre,
      mood,
      lyrics: lyrics || null,
      format: 'mp3',
    },
  });
}

// Submit video generation job
export async function submitVideoJob({ baseUrl, apiKey, title, script, niche, language, duration }) {
  return callCiberfobiaAPI({
    baseUrl,
    apiKey,
    endpoint: '/v1/video/generate',
    payload: {
      title,
      script,
      niche,
      language,
      duration,
      output_format: 'mp4',
      upload_to_youtube: true,
    },
  });
}

// Check job status
export async function checkJobStatus({ baseUrl, apiKey, jobId }) {
  if (!apiKey) throw new Error('Ciberfobia API Key no configurada');
  const url = `${baseUrl.replace(/\/$/, '')}/v1/jobs/${jobId}`;

  const response = await fetch(url, {
    headers: { 'x-api-key': apiKey },
  });

  if (!response.ok) {
    throw new Error(`Status check error: ${response.status}`);
  }

  return response.json();
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
