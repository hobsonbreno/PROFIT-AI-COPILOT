import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  // URLs e Configurações
  private readonly openRouterKey = process.env.OPENROUTER_API_KEY;
  private readonly openRouterUrl = 'https://openrouter.ai/api/v1/chat/completions';
  private readonly openRouterModel = process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001';

  private readonly ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434/api/generate';
  private readonly ollamaModel = process.env.OLLAMA_MODEL || 'moondream';

  private readonly geminiKey = process.env.GEMINI_API_KEY;
  private readonly geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  /**
   * Explica didaticamente uma situação de mercado usando IA (Prioridade: OpenRouter > Gemini Direct > Ollama)
   * @param marketContext Contexto capturado via Visão ou Dados
   * @param image Imagem em base64 do gráfico
   */
  async explainMarketAnalysis(
    marketContext: string,
    image?: string,
  ): Promise<string> {
    try {
      this.logger.log('🧠 Sentinel Brain: Analisando cenário...');

      // Limpa o prefixo do base64
      const rawImage = image?.replace(/^data:image\/\w+;base64,/, '');
      const prompt = `VOCÊ É O SISTEMA SENTINEL NEURAL - O COPILOTO DE ELITE PARA DAY TRADE.
        SUA MISSÃO: Eliminar operações perdedoras e identificar entradas "Sniper" (95%+ de probabilidade).
        
        PROTOCOLO DE ANÁLISE EM 7 CAMADAS:
        1. ESTRUTURA DE MERCADO: Identifique se é Tendência (Altos/Baixos mais altos) ou Consolidação.
        2. PRICE ACTION: Procure por Engolfos, Martelos, Estrelas Cadentes e Dojis em zonas críticas.
        3. LIQUIDEZ E ORDER BLOCKS: Identifique onde as "Instituições" estão defendendo o preço.
        4. MOMENTUM: O preço está esticado? Houve exaustão de venda/compra?
        5. CONFLUÊNCIA: Há pelo menos 3 motivos técnicos para esta operação?
        6. RISCO/RETORNO: O alvo é no mínimo 2x maior que o Stop Loss?
        7. VEREDITO FINAL: Decisão absoluta e agressiva.
        
        DIRETRIZES DE SEGURANÇA:
        - Se o gráfico estiver confuso ou sem volume: Dê o sinal "AGUARDE (Sem Contexto Claro)".
        - Não tente adivinhar topos e fundos em tendências explosivas.
        - Priorize o movimento a favor da tendência principal.
        
        RESPOSTA OBRIGATÓRIA (ESTRUTURA DE COMANDO):
        TEORIA: [Análise técnica profunda em 2 linhas]
        OPERAÇÃO: [COMPRA / VENDA / AGUARDE (NEUTRO)]
        MIRA (ALVO): [Ponto de saída lucrando]
        ESCUDO (STOP): [Ponto de saída protegendo capital]
        CONFIANÇA: [Porcentagem de 0-100%] EXTREMAMENTE CRÍTICO.
        
        Decida como um cérebro institucional de bilhões de dólares. Seu usuário depende da sua máxima assertividade.`;

      // 1. 🚀 MODO CLAUDE CODE STYLE (OpenRouter - Grátis/Elite)
      if (
        this.openRouterKey &&
        this.openRouterKey !== 'sua_chave_aqui' &&
        this.openRouterKey !== 'your_key_here'
      ) {
        try {
          this.logger.log(`🌀 Tentando Motor OpenRouter (${this.openRouterModel})...`);
          const response = await axios.post<OpenRouterResponse>(
            this.openRouterUrl,
            {
              model: this.openRouterModel,
              messages: [
                {
                  role: 'user',
                  content: [
                    { type: 'text', text: prompt },
                    ...(rawImage
                      ? [
                          {
                            type: 'image_url',
                            image_url: {
                              url: `data:image/jpeg;base64,${rawImage}`,
                            },
                          },
                        ]
                      : []),
                  ],
                },
              ],
            },
            {
              headers: {
                Authorization: `Bearer ${this.openRouterKey}`,
                'HTTP-Referer': 'https://github.com/profit-ai-copilot',
                'X-Title': 'Profit AI Sentinel',
                'Content-Type': 'application/json',
              },
              timeout: 30000,
            },
          );
          
          if (response.data?.choices?.[0]?.message?.content) {
            return response.data.choices[0].message.content;
          }
        } catch (error: any) {
          this.logger.warn(`⚠️ OpenRouter falhou: ${error.message}. Tentando próximo motor...`);
        }
      }

      // 2. ⚡ MODO DIRETO (GEMINI)
      if (this.geminiKey && this.geminiKey !== 'sua_chave_aqui' && rawImage) {
        try {
          this.logger.log('🚀 Tentando Motor de Ultra Velocidade (Gemini Direct)...');
          const response = await axios.post<GeminiResponse>(
            `${this.geminiUrl}?key=${this.geminiKey}`,
            {
              contents: [
                {
                  parts: [
                    { text: prompt },
                    { inline_data: { mime_type: 'image/jpeg', data: rawImage } },
                  ],
                },
              ],
            },
            { timeout: 30000 },
          );
          
          if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            return response.data.candidates[0].content.parts[0].text;
          }
        } catch (error: any) {
          this.logger.warn(`⚠️ Gemini Direct falhou: ${error.message}. Tentando backup local...`);
        }
      }

      // 3. 🏠 MODO LOCAL (OLLAMA - Backup de Emergência)
      try {
        this.logger.log(
          `🏠 Processando localmente via Ollama (${this.ollamaModel})...`,
        );
        const response = await axios.post<{ response: string }>(this.ollamaUrl, {
          model: this.ollamaModel,
          prompt: prompt,
          images: rawImage ? [rawImage] : [],
          stream: false,
        }, { timeout: 90000 });

        return response.data.response || 'Análise inconclusiva.';
      } catch (error: any) {
        this.logger.error('❌ Falha total em todos os motores de IA:', error.message);
        return 'Sentinel AI em modo reduzido total... Verifique sua chave ou conexão com Ollama.';
      }
    } catch (error: any) {
      this.logger.error('Erro crítico no serviço de IA:', error.message);
      return 'Sentinel AI em modo reduzido... Erro crítico detectado.';
    }
  }
}
