import { Types } from 'mongoose';
import { TransferDto } from './../dtos/transactions.dto';
import { exists } from 'fs';
import { Transaction } from './../schema/transactions.schema';
import { BadRequestException, Injectable } from "@nestjs/common";
import { transferableAbortController } from 'util';
import { bindCallbackInternals } from 'rxjs/internal/observable/bindCallbackInternals';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TransactionResponse } from '../responses/transactions.reponses';
import { User } from '../../users/schemas/users.schema';

@Injectable()
export class TransactionService{
           

     constructor(
        @InjectModel(Transaction.name) private readonly transactionModel:Model<Transaction>,
        @InjectModel(User.name) private readonly userModel:Model<User>
     ){}

      async transferMoney (currentUser, transferDto:TransferDto){
         // 1. check if receiver exists

        const receiver=await this.userModel.findOne({
            username: transferDto.receiverUsername
        });
        console.log("Our receiver is:", receiver)
        if(!receiver){
            throw new  BadRequestException("receiver not found");
        }
         // 2.check if sender exists
        const sender = await this.userModel.findById(currentUser.id);
        console.log("Our sender is:", sender)

        if(!sender){
            throw new BadRequestException("sender not found")
        }
         
            // 3.prevents self transfer
        if(receiver._id.toString() === sender._id.toString()){
            throw new BadRequestException("You cannot transfer to yourself.");
        }

        //4. check if sender has sufficient balance
        if(sender.totalEarned < transferDto.amount){
            throw new BadRequestException("You have Insufficient balance.");
        }

        //5. deduct amount from sender
        sender.totalEarned -= transferDto.amount;
        await sender.save();

        //6. add amount to receiver
        receiver.totalEarned += transferDto.amount;
        await receiver.save();

        //7. creating transaction instance
        const newTransaction = await this.transactionModel.create({
            senderId: sender._id,
            receiverId: receiver._id,
            amount: transferDto.amount,
            status: "COMPLETED",
        });

        //8. saving
        const savedTransaction = await newTransaction.save();        
        
        //9. returning using our interceptor response
        const response:TransactionResponse= {
            id: savedTransaction._id.toString(),
            senderFullName: sender.fullname,
            senderUsername: sender.username,
            receiverFullName: receiver.fullname,
            receiverUsername: receiver.username,
            amount: savedTransaction.amount,
            currency: savedTransaction.currency,
            status: savedTransaction.status,
           createdAt: savedTransaction.createdAt,
        }

           return response;
        
        }



        async getAllTransactions(currentUser: any){
            const transactions = await this.transactionModel.find({
                $or: [
                    { senderId:new Types.ObjectId(currentUser.id) },
                    { receiverId: new Types.ObjectId(currentUser.id) }
                ]
            }).sort({ createdAt: -1 })
            .populate('senderId', 'username fullname').populate('receiverId', 'username fullname');

            if(transactions.length === 0){
                return [];
            }   
            const transactionResponses: TransactionResponse[] = transactions.map(transaction => {
                const sender = transaction.senderId as any;
                const receiver = transaction.receiverId as any;     
                return {
                    id: transaction._id.toString(),
                    senderFullName: sender.fullname,
                    senderUsername: sender?.username,   
                    receiverFullName: receiver?.fullname,
                    receiverUsername: receiver?.username,
                    amount: transaction.amount,
                    currency: transaction.currency,
                    status: transaction.status,
                    createdAt: transaction.createdAt,
                };
            });

            return transactionResponses;  


            }
       }
    