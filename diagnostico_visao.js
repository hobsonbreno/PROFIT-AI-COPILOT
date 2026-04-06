const key = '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';
const model = 'google/gemini-2.0-flash-001';

// Imagem 1x1 preta em base64
const dummyImage = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

async function diagnoseVision() {
  console.log(`🔍 Iniciando Diagnóstico de Visão no OpenRouter (${model})...`);
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'HTTP-Referer': 'https://github.com/profit-ai-copilot',
        'X-Title': 'Profit AI Diagnostic',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Analise este cenário tático de mercado.' },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/png;base64,${dummyImage}`,
              },
            }
          ]
        }]
      })
    });

    const data = await response.json();
    if (response.ok) {
      console.log('✅ VISÃO OK! Resposta:', data.choices[0].message.content);
    } else {
      console.log('❌ ERRO DE VISÃO NO OPENROUTER:', response.status, JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.log('❌ ERRO DE CONEXÃO:', error.message);
  }
}

diagnoseVision();
