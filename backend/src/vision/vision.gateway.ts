import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { HistoryService } from '../history/history.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class VisionGateway implements OnGatewayInit {
  @WebSocketServer() server!: Server;

  private logger: Logger = new Logger('VisionGateway');

  constructor(
    private readonly aiService: AiService,
    private readonly historyService: HistoryService,
  ) {}

  afterInit() {
    this.logger.log(
      'Sentinel Vision Gateway inicializado (Aguardando YOLO...)',
    );
  }

  /**
   * Recebe frames em tempo real para o streaming do HUD
   */
  @SubscribeMessage('livestream')
  handleStreaming(client: any, payload: { image: string }) {
    this.server.emit('livestream', payload.image);
  }

  // 🧠 ANÁLISE SOB DEMANDA (PEDAGÓGICA)
  @SubscribeMessage('request_analysis')
  handleRequestAnalysis(client: any, payload: { image: string }) {
    this.logger.log('🧠 Solicitação de Análise Pedagógica recebida...');

    const analysisId = `analytica-${Date.now()}`;
    const initialInsight = {
      id: analysisId,
      pattern: 'Escaneando Gráfico...',
      explanation:
        'O Agente Sentinel está interpretando o cenário técnico... Aguarde um momento.',
      operationType: 'AGUARDE',
      confidence: 0.5,
      screenshot: payload.image,
      timestamp: new Date().toISOString(),
      isPending: true,
    };
    this.server.emit('marketInsight', initialInsight);

    void (async () => {
      try {
        const analysis = await this.aiService.explainMarketAnalysis(
          'Interpretando este cenário tático de mercado no monitor.',
          payload.image,
        );

        // Extrair sinal do texto (Padrão Sniper: OPERAÇÃO: [COMPRA/VENDA])
        const analysisUpper = analysis.toUpperCase();
        let opsType = 'AGUARDE';
        if (analysisUpper.includes('OPERAÇÃO: COMPRA')) {
          opsType = 'COMPRA';
        } else if (analysisUpper.includes('OPERAÇÃO: VENDA')) {
          opsType = 'VENDA';
        }

        const finalInsight = {
          ...initialInsight,
          explanation:
            typeof analysis === 'string' ? analysis : JSON.stringify(analysis),
          operationType: opsType,
          confidence: 0.95,
          isPending: false,
        };

        await this.historyService.createLog(
          finalInsight.pattern,
          finalInsight.confidence,
          finalInsight.explanation,
          finalInsight.screenshot,
          finalInsight.operationType,
        );

        this.server.emit('marketInsight', finalInsight);
        this.logger.log('✅ Aula Tática concluída e enviada.');
      } catch (error) {
        this.logger.error('❌ Erro na análise da IA:', error);
      }
    })();
  }

  /**
   * Recebe as detecções do script Python (YOLO)
   */
  @SubscribeMessage('detections')
  handleDetections(
    client: any,
    payload: {
      pattern: string;
      confidence: number;
      screenshot?: string;
    },
  ) {
    this.logger.log(`Padrão detectado visualmente: ${payload.pattern}`);

    const analysisId = `yolo-${Date.now()}`;
    const initialInsight = {
      id: analysisId,
      pattern: payload.pattern,
      explanation:
        'Iniciando análise pedagógica profunda via IA... Aguarde para o detalhamento teórico.',
      operationType: 'AGUARDE',
      confidence: payload.confidence,
      screenshot: payload.screenshot,
      timestamp: new Date().toISOString(),
      isPending: true,
    };
    this.server.emit('marketInsight', initialInsight);

    void (async () => {
      try {
        const insightTxt = await this.aiService.explainMarketAnalysis(
          payload.pattern,
          payload.screenshot,
        );

        const insightUpper = insightTxt.toUpperCase();
        let opsType = 'AGUARDE';
        if (insightUpper.includes('OPERAÇÃO: COMPRA')) {
          opsType = 'COMPRA';
        } else if (insightUpper.includes('OPERAÇÃO: VENDA')) {
          opsType = 'VENDA';
        }

        const finalInsight = {
          ...initialInsight,
          explanation: insightTxt,
          operationType: opsType,
          isPending: false,
        };

        const savedLog = await this.historyService.createLog(
          payload.pattern,
          payload.confidence,
          insightTxt,
          payload.screenshot || '',
          opsType,
        );

        const savedLogAny = savedLog as any;
        finalInsight.id = savedLogAny?._id?.toString() || analysisId;
        this.server.emit('marketInsight', finalInsight);
      } catch (error) {
        this.logger.error('❌ Erro na análise da IA em background:', error);
      }
    })();
  }
}
