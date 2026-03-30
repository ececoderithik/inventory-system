import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsPositive, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Mechanical Keyboard', description: 'Product name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 129.99, description: 'Product price (positive number)' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({ example: 25, description: 'Product stock (non-negative number)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stock: number;
}

