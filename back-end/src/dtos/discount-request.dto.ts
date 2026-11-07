import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateBy,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import type { Campaign, Category } from '../interfaces/discount.interface.js';

const MAX_ITEMS = 1_000;
const MAX_QUANTITY = 1_000;
const MAX_MONEY = 1_000_000;
const MAX_POINTS = 1_000_000_000;

const CATEGORIES: Category[] = ['Clothing', 'Accessories', 'Electronics'];
const CAMPAIGN_TYPES: Campaign['type'][] = [
  'fixedAmount',
  'percentage',
  'categoryPercentage',
  'points',
  'seasonal',
];

const IsMoney = () =>
  ValidateBy({
    name: 'isMoney',
    validator: {
      validate: (value) =>
        typeof value === 'number' && Math.round(value * 100) / 100 === value,
      defaultMessage: (args) =>
        `${args?.property} must be a number with at most 2 decimal places`,
    },
  });

const forTypes =
  (...types: Campaign['type'][]) =>
  (campaign: CampaignDto) =>
    types.includes(campaign.type);

export class CartItemDto {
  @ApiProperty({ description: 'Item name', example: 'T-Shirt' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiProperty({ enum: CATEGORIES, example: 'Clothing' })
  @IsIn(CATEGORIES)
  category!: Category;

  @ApiProperty({ description: 'Price of one unit in THB', example: 350 })
  @IsMoney()
  @Min(0)
  @Max(MAX_MONEY)
  price!: number;

  @ApiProperty({ required: false, default: 1, example: 1 })
  @ValidateIf((item) => item.quantity !== undefined)
  @IsInt()
  @Min(1)
  @Max(MAX_QUANTITY)
  quantity: number = 1;
}

export class CampaignDto {
  @ApiProperty({ enum: CAMPAIGN_TYPES, example: 'percentage' })
  @IsIn(CAMPAIGN_TYPES)
  type!: Campaign['type'];

  @ApiProperty({
    required: false,
    description: 'fixedAmount: THB off',
    example: 50,
  })
  @ValidateIf(forTypes('fixedAmount'))
  @IsMoney()
  @IsPositive()
  @Max(MAX_MONEY)
  amount?: number;

  @ApiProperty({
    required: false,
    description: 'percentage and categoryPercentage: % off',
    example: 10,
  })
  @ValidateIf(forTypes('percentage', 'categoryPercentage'))
  @IsMoney()
  @IsPositive()
  @Max(100)
  percentage?: number;

  @ApiProperty({
    required: false,
    enum: CATEGORIES,
    description: 'categoryPercentage: the category to discount',
  })
  @ValidateIf(forTypes('categoryPercentage'))
  @IsIn(CATEGORIES)
  category?: Category;

  @ApiProperty({
    required: false,
    description: 'points: customer points, 1 point = 1 THB',
    example: 68,
  })
  @ValidateIf(forTypes('points'))
  @IsInt()
  @Min(0)
  @Max(MAX_POINTS)
  points?: number;

  @ApiProperty({
    required: false,
    description: 'seasonal: every X THB',
    example: 300,
  })
  @ValidateIf(forTypes('seasonal'))
  @IsMoney()
  @IsPositive()
  @Max(MAX_MONEY)
  every?: number;

  @ApiProperty({
    required: false,
    description: 'seasonal: Y THB off',
    example: 40,
  })
  @ValidateIf(forTypes('seasonal'))
  @IsMoney()
  @IsPositive()
  @Max(MAX_MONEY)
  discount?: number;
}

export class DiscountRequestDto {
  @ApiProperty({ type: [CartItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items!: CartItemDto[];

  @ApiProperty({
    type: [CampaignDto],
    required: false,
    description: 'At most one campaign from each group',
  })
  @ValidateIf((request) => request.campaigns !== undefined)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampaignDto)
  campaigns: Campaign[] = [];
}
