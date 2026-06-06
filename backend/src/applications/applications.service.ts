import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Application, ApplicationDocument } from './schemas/application.schema';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { MovePhaseDto } from './dto/move-phase.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,
  ) {}

  async create(dto: CreateApplicationDto) {
    const doc = await this.applicationModel.create({
      ...dto,
      tasks: [],
      contacts: [],
      interviews: [],
    });
    return this.toClientShape(doc);
  }

  async findAll() {
    const docs = await this.applicationModel.find().sort({ createdAt: -1 }).exec();
    return docs.map((d) => this.toClientShape(d));
  }

  async update(id: string, dto: UpdateApplicationDto) {
    const doc = await this.applicationModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
    if (!doc) throw new NotFoundException(`Application ${id} not found`);
    return this.toClientShape(doc);
  }

  async remove(id: string): Promise<void> {
    const result = await this.applicationModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException(`Application ${id} not found`);
  }

  async movePhase(id: string, dto: MovePhaseDto) {
    let status: string;
    if (dto.destinationPhase === 'offer') status = 'offered';
    else if (dto.destinationPhase === 'rejected') status = 'rejected';
    else status = 'active';

    const doc = await this.applicationModel
      .findByIdAndUpdate(
        id,
        { $set: { phase: dto.destinationPhase, status } },
        { new: true, runValidators: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application ${id} not found`);
    return this.toClientShape(doc);
  }

  // --- Tasks ---

  async addTask(appId: string, dto: CreateTaskDto) {
    const doc = await this.applicationModel
      .findByIdAndUpdate(
        appId,
        { $push: { tasks: { title: dto.title, completed: false, dueDate: dto.dueDate } } },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application ${appId} not found`);
    return this.toClientShape(doc);
  }

  async updateTask(appId: string, taskId: string, dto: UpdateTaskDto) {
    const updateFields: Record<string, any> = {};
    if (dto.title !== undefined) updateFields['tasks.$.title'] = dto.title;
    if (dto.completed !== undefined) updateFields['tasks.$.completed'] = dto.completed;
    if (dto.dueDate !== undefined) updateFields['tasks.$.dueDate'] = dto.dueDate;

    const doc = await this.applicationModel
      .findOneAndUpdate(
        { _id: appId, 'tasks._id': taskId },
        { $set: updateFields },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application or task not found`);
    return this.toClientShape(doc);
  }

  async removeTask(appId: string, taskId: string): Promise<void> {
    const doc = await this.applicationModel
      .findByIdAndUpdate(appId, { $pull: { tasks: { _id: taskId } } }, { new: true })
      .exec();
    if (!doc) throw new NotFoundException(`Application ${appId} not found`);
  }

  // --- Contacts ---

  async addContact(appId: string, dto: CreateContactDto) {
    const doc = await this.applicationModel
      .findByIdAndUpdate(appId, { $push: { contacts: { ...dto } } }, { new: true })
      .exec();
    if (!doc) throw new NotFoundException(`Application ${appId} not found`);
    return this.toClientShape(doc);
  }

  async updateContact(appId: string, contactId: string, dto: UpdateContactDto) {
    const updateFields: Record<string, any> = {};
    if (dto.name !== undefined) updateFields['contacts.$.name'] = dto.name;
    if (dto.role !== undefined) updateFields['contacts.$.role'] = dto.role;
    if (dto.email !== undefined) updateFields['contacts.$.email'] = dto.email;
    if (dto.phone !== undefined) updateFields['contacts.$.phone'] = dto.phone;
    if (dto.notes !== undefined) updateFields['contacts.$.notes'] = dto.notes;

    const doc = await this.applicationModel
      .findOneAndUpdate(
        { _id: appId, 'contacts._id': contactId },
        { $set: updateFields },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application or contact not found`);
    return this.toClientShape(doc);
  }

  async removeContact(appId: string, contactId: string): Promise<void> {
    const doc = await this.applicationModel
      .findByIdAndUpdate(appId, { $pull: { contacts: { _id: contactId } } }, { new: true })
      .exec();
    if (!doc) throw new NotFoundException(`Application ${appId} not found`);
  }

  // --- Interviews ---

  async addInterview(appId: string, dto: CreateInterviewDto) {
    const doc = await this.applicationModel
      .findByIdAndUpdate(
        appId,
        { $push: { interviews: { ...dto, completed: false } } },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application ${appId} not found`);
    return this.toClientShape(doc);
  }

  async updateInterview(appId: string, interviewId: string, dto: UpdateInterviewDto) {
    const updateFields: Record<string, any> = {};
    if (dto.title !== undefined) updateFields['interviews.$.title'] = dto.title;
    if (dto.date !== undefined) updateFields['interviews.$.date'] = dto.date;
    if (dto.type !== undefined) updateFields['interviews.$.type'] = dto.type;
    if (dto.completed !== undefined) updateFields['interviews.$.completed'] = dto.completed;
    if (dto.notes !== undefined) updateFields['interviews.$.notes'] = dto.notes;

    const doc = await this.applicationModel
      .findOneAndUpdate(
        { _id: appId, 'interviews._id': interviewId },
        { $set: updateFields },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application or interview not found`);
    return this.toClientShape(doc);
  }

  async removeInterview(appId: string, interviewId: string): Promise<void> {
    const doc = await this.applicationModel
      .findByIdAndUpdate(
        appId,
        { $pull: { interviews: { _id: interviewId } } },
        { new: true },
      )
      .exec();
    if (!doc) throw new NotFoundException(`Application ${appId} not found`);
  }

  private toClientShape(doc: ApplicationDocument) {
    const obj = doc.toObject({ virtuals: false });
    const mapId = ({ _id, ...rest }: any) => ({ id: _id.toString(), ...rest });
    const { _id, __v, ...rest } = obj;
    return {
      id: _id.toString(),
      ...rest,
      tasks: (rest.tasks || []).map(mapId),
      contacts: (rest.contacts || []).map(mapId),
      interviews: (rest.interviews || []).map(mapId),
    };
  }
}
