import { JwtAuthGuard } from '../../commons/guards/jwt.auth.guards';
import { TaskResponse } from './../responses/task.responses';
import { TaskService} from './../services/task.services';
import { Controller, Get, Param, Patch, Req } from "@nestjs/common";

@Controller('tasks')
export class TaskController{
    constructor (
                  private readonly taskService:TaskService
    ){}
                        @Get('create-daily-tasks')
                        async createDailyTask(){
                            const  result = await this.taskService.createdailyTasks();
                            return result;
                        }
                        @Get('daily-tasks')
                        async getDailyTask(){
                        const result = await this.taskService.getDailyTasks()
                        return result;
                        }

                @JwtAuthGuard()
                @Patch('complete/:taskId')
                async completeTask( @Req() req: any, @Param('taskId') taskId:string){

                const userId=req.user;
                const result =await this.taskService.completeTask(userId,taskId);
                return result;
                } 
                @JwtAuthGuard()
                @Get('my-completed-tasks')
                async myCompletedTask(@Req() req:any){

                const currentUser=req.user;
                const result =await this.taskService.getUserCompletedTasks(currentUser);
                return result
                }



}