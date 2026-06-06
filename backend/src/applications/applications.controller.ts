import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { MovePhaseDto } from './dto/move-phase.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';

@Controller('api/applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  create(@Body() dto: CreateApplicationDto) {
    return this.applicationsService.create(dto);
  }

  @Get()
  findAll() {
    return this.applicationsService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateApplicationDto) {
    return this.applicationsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.applicationsService.remove(id);
  }

  @Patch(':id/phase')
  movePhase(@Param('id') id: string, @Body() dto: MovePhaseDto) {
    return this.applicationsService.movePhase(id, dto);
  }

  // Tasks
  @Post(':id/tasks')
  addTask(@Param('id') id: string, @Body() dto: CreateTaskDto) {
    return this.applicationsService.addTask(id, dto);
  }

  @Patch(':id/tasks/:taskId')
  updateTask(
    @Param('id') id: string,
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.applicationsService.updateTask(id, taskId, dto);
  }

  @Delete(':id/tasks/:taskId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeTask(@Param('id') id: string, @Param('taskId') taskId: string) {
    return this.applicationsService.removeTask(id, taskId);
  }

  // Contacts
  @Post(':id/contacts')
  addContact(@Param('id') id: string, @Body() dto: CreateContactDto) {
    return this.applicationsService.addContact(id, dto);
  }

  @Patch(':id/contacts/:contactId')
  updateContact(
    @Param('id') id: string,
    @Param('contactId') contactId: string,
    @Body() dto: UpdateContactDto,
  ) {
    return this.applicationsService.updateContact(id, contactId, dto);
  }

  @Delete(':id/contacts/:contactId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeContact(@Param('id') id: string, @Param('contactId') contactId: string) {
    return this.applicationsService.removeContact(id, contactId);
  }

  // Interviews
  @Post(':id/interviews')
  addInterview(@Param('id') id: string, @Body() dto: CreateInterviewDto) {
    return this.applicationsService.addInterview(id, dto);
  }

  @Patch(':id/interviews/:interviewId')
  updateInterview(
    @Param('id') id: string,
    @Param('interviewId') interviewId: string,
    @Body() dto: UpdateInterviewDto,
  ) {
    return this.applicationsService.updateInterview(id, interviewId, dto);
  }

  @Delete(':id/interviews/:interviewId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeInterview(@Param('id') id: string, @Param('interviewId') interviewId: string) {
    return this.applicationsService.removeInterview(id, interviewId);
  }
}
