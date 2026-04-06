import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { History, HistoryDocument } from './history.schema';

@Injectable()
export class HistoryService {
  private readonly logger = new Logger(HistoryService.name);

  constructor(
    @InjectModel(History.name)
    private historyModel: Model<HistoryDocument>,
  ) {}

  /**
   * Salva um insight pedagógico no banco de dados
   */
  async createLog(
    pattern: string,
    confidence: number,
    insight: string,
    screenshotUrl?: string,
    operationType: string = 'Atenção',
  ): Promise<History | null> {
    try {
      const log = new this.historyModel({
        pattern,
        confidence,
        insight,
        screenshotUrl,
        operationType,
        result: 'Pending',
        timestamp: new Date(),
      });
      this.logger.log(`Salvando registro de histórico: ${pattern}`);
      return await log.save();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Erro ao salvar no MongoDB: ${message}`);
      return null;
    }
  }

  /**
   * Atualiza o resultado de uma operação (Win/Loss)
   */
  async updateResult(id: string, result: 'Win' | 'Loss'): Promise<History | null> {
    return this.historyModel.findByIdAndUpdate(id, { result }, { new: true }).exec();
  }


  /**
   * Busca os últimos registros
   */
  async getLatestLogs(limit: number = 10): Promise<History[]> {
    return this.historyModel.find().sort({ timestamp: -1 }).limit(limit).exec();
  }
}
