import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { ExchangeRate, exchangeRateSchema } from "./rate.schema";
import { HttpModule } from "@nestjs/axios";
import { ExchangeRatesService } from "./services/exchange-rate.services";
import { ExchangeRateController } from "./controllers/exchange-rate.controllers";

@Module({
    imports: [
        MongooseModule.forFeature([
            {name: ExchangeRate.name, schema: exchangeRateSchema}
        ]),

        HttpModule
    ],

    controllers: [
        ExchangeRateController
    ],

    providers: [
        ExchangeRatesService
    ]
})
export class ExchangeRatesModule {}
