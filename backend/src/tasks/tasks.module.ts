import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TaskService } from './services/task.services';
import { TaskController } from './controllers/tasks.controllers';
import { Task, taskSchema, UserTask, userTaskSchema } from './schema/task.schema';
import { ScheduleModule } from '@nestjs/schedule';
import { Referral, referralSchema } from '../referrals/schema/referrals.schema';
import { User, userSchema } from '../users/schemas/users.schema';
import { UserService } from '../users/services/users.services';
import { ReferralService } from '../referrals/services/referrals.services';

@Module({


imports: [
        MongooseModule.forFeature([
            { name: Task.name, schema: taskSchema },
            { name: UserTask.name, schema: userTaskSchema },
              { name: User.name, schema: userSchema },
              { name: Referral.name, schema: referralSchema },
        
            
            // { name: Referral.name, schema: referralSchema }
        ]),

     ScheduleModule.forRoot(), // Add this line to enable Cron jobs
    TasksModule,
    ],
    controllers: [TaskController],
    providers: [
        TaskService,
        UserService,
        ReferralService
    
    ],

})
export class TasksModule {}
