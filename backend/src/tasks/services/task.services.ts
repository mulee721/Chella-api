import { UserService } from './../../users/services/users.services';
import { InjectModel } from '@nestjs/mongoose';
import { Task, UserTask } from './../schema/task.schema';
import { BadRequestException, Injectable, Patch } from "@nestjs/common";
import { Mode } from 'fs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TaskResponse } from '../responses/task.responses';
import { Model } from 'mongoose';


@Injectable()
export class TaskService{
    constructor(
        @InjectModel(Task.name) private readonly taskModel:Model<Task>,
        @InjectModel(UserTask.name) private readonly userTaskModel:Model<UserTask>,

        private readonly usersService: UserService
    ){}

//baccground to create daily tASK
@Cron(CronExpression.EVERY_30_MINUTES)
async createdailyTasks(){
    console.log(" HEY WE ARE RUNNING A CORN JOB EVERY 30 MINUTES ")
    const today =new Date().toISOString().split('T')[0];
// coubt toadys tSK
const taskCount =await this.taskModel.countDocuments({
    taskDate:today
});

if(taskCount>=5){
    console.log("todays task is already created")
    return;
}


//2. let's manage incase of server down and create only missing tasks
        const tasksToCreate = 5 - taskCount;

        //3. create tasks
        for(let i=0; i<tasksToCreate; i++){
            const newTask = new this.taskModel({
                title: `Daily Task ${taskCount + i + 1}`,
                rewardAmount: 10,
                taskDate: today
            });

            await newTask.save();
        }
        console.log(`${tasksToCreate} tasks created for today.`);
    }

    //fetch daily tasks 
    async getDailyTasks(){
        const today = new Date().toISOString().split('T')[0];

        const todayTasks = await this.taskModel.find({
            taskDate: today
        });

        const response: TaskResponse[]=todayTasks.map((task) => ({
            id: task._id.toString(),
            title: task.title,
            rewardAmount: task.rewardAmount,
            taskDate: task.taskDate,
        }));

        return response;
    }
    //complete task
    async completeTask(currentUser,taskId:string){


        //lets check if task exists

        const task=await this.taskModel.findById(taskId);
        if(!task){
            throw new  BadRequestException("Task is not found");
        }
        //lets check existence the completed task
        const alreadyCompletedExists=await this.userTaskModel.exists({
            userId:currentUser.id,
            taskId:taskId
        });
        

        if(alreadyCompletedExists){
            throw new BadRequestException("Task already completed");

        }

        //creating new user completed task
        const userTask= await this.userTaskModel.create({
            userId:currentUser.id,
            taskId:taskId,
            isCompleted:true
        });
        
        const savedUserTask=await userTask.save();
        
        const updatedUser=await this.usersService.addTaskRewardToUser(currentUser.id, task.rewardAmount);
                    // use interceptor and respond back
                    const response:TaskResponse={
                        id:task?._id.toString(),
                        rewardAmount:task.rewardAmount,
                        taskDate:task.taskDate,
                        isCompleted:savedUserTask.isCompleted
                    }

                    return response;
    }

        //get user completed taskfrom user task collection
            async getUserCompletedTasks(currentUser){

        const userTasks= await this.userTaskModel.find({


            userId:currentUser.id,
            isCompleted:true
        });
        
            const taskIds=userTasks.map(userTask=>userTask.taskId);

            const tasks=await this.taskModel.find({

                _id:{$in:taskIds}
            });
            //3.peparing responses

            const respones :TaskResponse[]=tasks.map((task)=>({
        id:task._id.toString(),
        title:task.title,
        rewardAmount:task.rewardAmount,
        taskDate:task.taskDate,
        isCompleted:true

      }));
      return respones;

    }



}
