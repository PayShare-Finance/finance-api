import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ExampleDocument = HydratedDocument<Example>;

@Schema({
  collection: 'example',
  timestamps: true,
})
export class Example {
  public static readonly collectionName = 'example';

  @Prop({
    name: 'user_id',
    type: Number,
    required: true,
    index: true,
  })
  public userId: number;

  @Prop({
    name: 'description',
    type: String,
    required: true,
    trim: true,
  })
  public description: string;
}

export const ExampleSchema = SchemaFactory.createForClass(Example);
