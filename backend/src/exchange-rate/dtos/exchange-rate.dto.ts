import { IsEnum, IsNumber, IsString } from "class-validator";

export class RateConversionDto{
    @IsNumber()
    @IsNumber()
    amount:number;
    @IsEnum(['USD','EUR','ETB'],{message:"currency must be one of the ff: USD, EUR, or ETB"})
    @IsString()
    fromCurrency:string;
    @IsEnum(['USD','EUR','ETB'],{message:"currency must be one of USD, EUR, or ETB"})
    @IsString()
    toCurrency:string;

}