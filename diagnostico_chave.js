const key = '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';
const model = 'google/gemini-2.0-flash-001';

async function diagnose() {
  console.log(`🔍 Iniciando Diagnóstico de Chave no OpenRouter...`);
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
        messages: [{ role: 'user', content: 'Teste Rápido' }]
      })
    });

    const data = await response.json();
    if (response.ok) {
      console.log('✅ CHAVE OK! Resposta:', data.choices[0].message.content);
    } else {
      console.log('❌ ERRO DO OPENROUTER:', response.status, JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.log('❌ ERRO DE CONEXÃO:', error.message);
  }
}

diagnose();
