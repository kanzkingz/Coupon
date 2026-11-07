import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { DiscountRequestDto } from './dtos/discount-request.dto.js';
import {
  DiscountResultDto,
  InvalidRequestDto,
} from './dtos/discount-response.dto.js';
import { DiscountResult } from './interfaces/discount.interface.js';
import { discountRequestExamples } from './docs/discount.docs.js';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Say hello' })
  @ApiOkResponse({ description: 'Greeting message', type: String })
  getHello(): Promise<string> {
    return this.appService.getHello();
  }

  @Post('calculate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Calculate the final price of a cart' })
  @ApiBody({ type: DiscountRequestDto, examples: discountRequestExamples })
  @ApiResponse({ status: 200, type: DiscountResultDto })
  @ApiResponse({ status: 400, type: InvalidRequestDto })
  calculate(@Body() body: DiscountRequestDto): Promise<DiscountResult> {
    console.log(body);
    return this.appService.calculate(body);
  }
}
