import { ExchangeRatesService } from './../services/exchange-rate.services';
import { exchangeRateSchema } from './../rate.schema';
import { ExchangeRatesModule } from './../exchange-rate.module';
import { Body, Controller, Get, Post } from "@nestjs/common";
import { dot } from 'node:test/reporters';
import { RateConversionDto } from '../dtos/exchange-rate.dto';

@Controller('exchange-rate')
export class ExchangeRateController{
    constructor( 
        private readonly exchangeRatesService:ExchangeRatesService    
     ){}  

 @Get('todays-rate')
 async getTodaysRate(){
    return await this.exchangeRatesService.getTodaysExchangeRate();
    }
    @Post('conversion')
    async currencyConversion(@Body() RateConversionDto:RateConversionDto){
        return await this.exchangeRatesService.currencyConversion(RateConversionDto);
 
    }
}   