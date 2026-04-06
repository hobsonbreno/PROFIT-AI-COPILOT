import { Controller, Get, Query } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('explain')
  async getExplanation(@Query('context') context: string) {
    const analysis = await this.aiService.explainMarketAnalysis(context || 'Mercado lateral');
    return {
      status: 'success',
      data: {
        analysis,
      },
    };
  }
}
