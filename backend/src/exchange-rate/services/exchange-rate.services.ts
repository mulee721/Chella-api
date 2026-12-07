import { RateConversionDto } from './../dtos/exchange-rate.dto';
import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Cron, CronExpression } from "@nestjs/schedule";
import { ExchangeRate } from "../rate.schema";
import { Model } from "mongoose";
import { conversionResponse, RateResponse } from '../responses/exchange-rate.responses';

@Injectable()
export class ExchangeRatesService {
    constructor(
        @InjectModel(ExchangeRate.name) private readonly rateModel: Model<ExchangeRate>,
        private readonly httpService: HttpService
    ){}

    @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
    async sendRequestAndUpdateRates(){
        try {
            const today = new Date().toISOString().split('T')[0];

            const existingRate = await this.rateModel.findOne({
                exchangeDate: today
            });

            if(existingRate){
                console.log("Today's exchange rate already exists");
                return;
            }
            //let's send request
            const response = await this.httpService.axiosRef.get(
                `${process.env.EXCHANGE_RATE_API_URL}`,
            );
            if(response.data.result === "success"){
                const etbToUsd = response.data.conversion_rates.USD;
                const etbToEur = response.data.conversion_rates.EUR;
                const etb = response.data.conversion_rates.ETB;


                //if not create new rate for today
                const newRate = await this.rateModel.create({
                    usdRate: etbToUsd,
                    eurRate: etbToEur,
                    etbRate: etb,
                    exchangeDate: today
                });

                await newRate.save();
            }

        } catch(error){
            console.log(error)
            throw new Error("Failed to fetch excahnge rate.")
        }
    }
    async getTodaysExchangeRate(){
        const today = new Date().toISOString().split('T')[0];
        const todaysRate = await this.rateModel.findOne({
            exchangeDate: today
        });
        if(!todaysRate){
            throw new Error("Today's exchange rate not found.");
        }
        const response:RateResponse={

            id:todaysRate._id.toString(),
            usdRate:todaysRate.usdRate,
            eurRate:todaysRate.eurRate,     
            etbRate:todaysRate.etbRate,
            exchangeDate:todaysRate.exchangeDate
        }
        return response;    
        }
        //service for conversion
        async currencyConversion(RateConversionDto:RateConversionDto){
            const todaysRate = await this.getTodaysExchangeRate();
            let convertedAmount:number;
            //same currency
            if(RateConversionDto.fromCurrency === RateConversionDto.toCurrency){
                convertedAmount = RateConversionDto.amount;
            }   
            //different currency etb-usd
            else if(RateConversionDto.fromCurrency === 'ETB' && RateConversionDto.toCurrency === 'USD'){
                convertedAmount=RateConversionDto.amount*todaysRate.usdRate;
            }
            //different currency etb-euro
            else if(RateConversionDto.fromCurrency === 'ETB' && RateConversionDto.toCurrency === 'EUR'){
                convertedAmount=RateConversionDto.amount*todaysRate.eurRate;
            }
            else{
                throw new BadRequestException("Conversion for the selected currency pair is not supported yet.");
            }
            const response:conversionResponse={
                fromCurrency:RateConversionDto.fromCurrency,
                toCurrency:RateConversionDto.toCurrency,
                amount:convertedAmount
            }
            return response;


           
        }
    }