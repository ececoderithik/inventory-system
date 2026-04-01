import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsMongoId, IsOptional, Min } from 'class-validator';

export enum PaymentSimulationMode {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
  RANDOM = 'RANDOM',
}

export class CreateOrderDto {
  @ApiProperty({
    example: '65f0c13e8f9a4b2d7e3a1c90',
    description: 'MongoDB productId to order',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({
    example: 1,
    description: 'Quantity to purchase (positive integer)',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({
    enum: PaymentSimulationMode,
    enumName: 'PaymentSimulationMode',
    required: false,
    default: PaymentSimulationMode.RANDOM,
    description: 'Controls payment simulation behavior',
  })
  @IsOptional()
  @IsEnum(PaymentSimulationMode)
  simulationMode?: PaymentSimulationMode;
}

