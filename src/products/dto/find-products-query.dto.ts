import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class FindProductsQueryDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number (starts from 1)',
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Number of items per page (max 100)',
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 'keyboard',
    description: 'Case-insensitive name search',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: '-createdAt',
    description: 'Sort by field: price, -price, createdAt, -createdAt',
    default: '-createdAt',
  })
  @IsOptional()
  @IsIn(['price', '-price', 'createdAt', '-createdAt'])
  sort?: 'price' | '-price' | 'createdAt' | '-createdAt' = '-createdAt';
}
