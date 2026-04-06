import { Module } from '@nestjs/common';
import { VisionGateway } from './vision.gateway';
import { AiModule } from '../ai/ai.module';
import { HistoryModule } from '../history/history.module';

@Module({
  imports: [AiModule, HistoryModule],
  providers: [VisionGateway],
})
export class VisionModule {}
