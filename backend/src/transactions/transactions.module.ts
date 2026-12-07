import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Transaction, TransactionSchema } from './schema/transactions.schema';
import { TransactionController } from './controllers/transactions.controllers';
import { TracingChannel } from 'node:diagnostics_channel';
import { TransactionService } from './services/transactions.services';
import { User,userSchema } from '../users/schemas/users.schema';

@Module({

imports:[

MongooseModule.forFeature([
      {name:Transaction.name,schema:TransactionSchema},
      {name:User.name,schema:userSchema}


     ])
],
controllers:[

      TransactionController
],
providers:[ TransactionService],

})
export class TransactionsModule {}
