import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HistoryDocument = History & Document;

@Schema()
export class History {
  @Prop({ required: true })
  pattern: string;

  @Prop({ required: true })
  confidence: number;

  @Prop({ required: true })
  insight: string;

  @Prop()
  screenshotUrl: string;

  @Prop({ enum: ['Compra', 'Venda', 'Atenção'], default: 'Atenção' })
  operationType: string;

  @Prop({ enum: ['Win', 'Loss', 'Pending'], default: 'Pending' })
  result: string;

  @Prop({ default: Date.now })
  timestamp: Date;

  @Prop({ type: Object })
  metadata: Record<string, any>;
}


export const HistorySchema = SchemaFactory.createForClass(History);
