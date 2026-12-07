import { Prop, Schema,SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { User } from "../../users/schemas/users.schema";


 @Schema({timestamps:true}) 
  export class Transaction extends Document{

    @Prop({type:Types.ObjectId,ref:User.name,required:true})
    senderId:Types.ObjectId;

    @Prop({type:Types.ObjectId,ref:User.name,required:true})
    receiverId:Types.ObjectId;

     @Prop()
    transactionId:string;
     @Prop({required:true})
    amount:number;
     @Prop()
    currency:string;
    
    @Prop({default:'ETB',enum:['EURO','USD','ETB']})
    transactionType:string;
     
     @Prop()
    status:string;  
    createdAt: Date;
    updatedAt: Date;
  }

  export const TransactionSchema=SchemaFactory.createForClass(Transaction);