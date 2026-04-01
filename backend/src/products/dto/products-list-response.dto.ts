import { ApiProperty } from '@nestjs/swagger';

/** Temporary wrapper to verify cache vs DB in Swagger. Remove when done. */
export class ProductsListResponseDto {
  @ApiProperty({ enum: ['cache', 'db'] })
  source: 'cache' | 'db';

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  data: Record<string, unknown>[];
}
