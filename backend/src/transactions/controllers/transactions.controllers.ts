import { Body, Controller, Get, Post, Req } from "@nestjs/common";
import { TransactionService } from "../services/transactions.services";
import { TransferDto } from "../dtos/transactions.dto";
import { JwtAuthGuard } from "../../commons/guards/jwt.auth.guards";

@Controller('transactions')
export class TransactionController {
    constructor(
        private readonly transactionService: TransactionService
    ) {}

    @JwtAuthGuard()
    @Post('transfer')
    async transferMoney(@Req() req: any, @Body() transferDto: TransferDto) {
        const currentUser = req.user;
        const result = await this.transactionService.transferMoney(currentUser, transferDto);
        return result;
    }

@JwtAuthGuard()// Ensure this is here!
@Get('history')
async getAllTransactions(@Req() req: any) {
    return await this.transactionService.getAllTransactions(req.user);
}

}