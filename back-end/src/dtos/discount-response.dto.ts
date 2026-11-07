import { ApiProperty } from '@nestjs/swagger';

export class AppliedCampaignDto {
  @ApiProperty({
    description: 'The campaign as it was sent',
    type: 'object',
    additionalProperties: true,
    example: { type: 'percentage', percentage: 10 },
  })
  campaign: object;

  @ApiProperty({ enum: ['coupon', 'onTop', 'seasonal'], example: 'coupon' })
  group: string;

  @ApiProperty({
    description: 'THB actually taken off by this campaign',
    example: 85,
  })
  discount: number;

  @ApiProperty({
    description: 'THB left to pay once this campaign has been applied',
    example: 765,
  })
  priceAfter: number;
}

export class DiscountResultDto {
  @ApiProperty({ description: 'Cart total in THB', example: 850 })
  subtotal: number;

  @ApiProperty({
    description: 'Campaigns in the order they were applied',
    type: [AppliedCampaignDto],
  })
  applied: AppliedCampaignDto[];

  @ApiProperty({ description: 'THB taken off in total', example: 85 })
  totalDiscount: number;

  @ApiProperty({ description: 'THB left to pay', example: 765 })
  finalPrice: number;
}

export class InvalidRequestDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({
    description: 'Every problem found',
    example: ['items.0.price must not be less than 0'],
  })
  message!: string[];

  @ApiProperty({ example: 'Bad Request' })
  error!: string;
}
