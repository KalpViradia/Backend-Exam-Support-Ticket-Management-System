import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { TicketStatusLog } from './entities/ticket-status-log.entity';
import { User } from '../users/entities/user.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { AssignDto } from './dto/assign.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

const STATUS_ORDER = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
    @InjectRepository(TicketStatusLog)
    private statusLogsRepository: Repository<TicketStatusLog>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createTicketDto: CreateTicketDto, user: User): Promise<Ticket> {
    const ticket = this.ticketsRepository.create({
      title: createTicketDto.title,
      description: createTicketDto.description,
      priority: createTicketDto.priority || 'MEDIUM',
      created_by: user,
    });
    const saved = await this.ticketsRepository.save(ticket);
    return (await this.ticketsRepository.findOne({
      where: { id: saved.id },
      relations: [
        'created_by',
        'created_by.role',
        'assigned_to',
        'assigned_to.role',
      ],
    }))!;
  }

  async findAll(user: User): Promise<Ticket[]> {
    const roleName = user.role.name;

    if (roleName === 'MANAGER') {
      return this.ticketsRepository.find({
        relations: [
          'created_by',
          'created_by.role',
          'assigned_to',
          'assigned_to.role',
        ],
      });
    }

    if (roleName === 'SUPPORT') {
      return this.ticketsRepository.find({
        where: { assigned_to: { id: user.id } },
        relations: [
          'created_by',
          'created_by.role',
          'assigned_to',
          'assigned_to.role',
        ],
      });
    }

    return this.ticketsRepository.find({
      where: { created_by: { id: user.id } },
      relations: [
        'created_by',
        'created_by.role',
        'assigned_to',
        'assigned_to.role',
      ],
    });
  }

  async assignTicket(id: number, assignDto: AssignDto): Promise<Ticket> {
    const ticket = await this.ticketsRepository.findOne({
      where: { id },
      relations: [
        'created_by',
        'created_by.role',
        'assigned_to',
        'assigned_to.role',
      ],
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const targetUser = await this.usersRepository.findOne({
      where: { id: Number(assignDto.userId) },
      relations: ['role'],
    });

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    if (targetUser.role.name === 'USER') {
      throw new BadRequestException(
        'Cannot assign ticket to a user with role USER',
      );
    }

    ticket.assigned_to = targetUser;
    await this.ticketsRepository.save(ticket);

    return (await this.ticketsRepository.findOne({
      where: { id },
      relations: [
        'created_by',
        'created_by.role',
        'assigned_to',
        'assigned_to.role',
      ],
    }))!;
  }

  async updateStatus(
    id: number,
    updateStatusDto: UpdateStatusDto,
    user: User,
  ): Promise<Ticket> {
    const ticket = await this.ticketsRepository.findOne({
      where: { id },
      relations: [
        'created_by',
        'created_by.role',
        'assigned_to',
        'assigned_to.role',
      ],
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const oldIndex = STATUS_ORDER.indexOf(ticket.status);
    const newIndex = STATUS_ORDER.indexOf(updateStatusDto.status);

    if (user.role.name === 'SUPPORT' && ticket.assigned_to?.id !== user.id) {
      throw new ForbiddenException(
        'You can only update the status of tickets assigned to you',
      );
    }

    if (newIndex <= oldIndex) {
      throw new BadRequestException(
        `Invalid status transition: ${ticket.status} → ${updateStatusDto.status}. Status can only move forward.`,
      );
    }

    if (newIndex !== oldIndex + 1) {
      throw new BadRequestException(
        `Invalid status transition: ${ticket.status} → ${updateStatusDto.status}. Must transition one step at a time.`,
      );
    }

    const log = this.statusLogsRepository.create({
      ticket: ticket,
      old_status: ticket.status,
      new_status: updateStatusDto.status,
      changed_by: user,
    });
    await this.statusLogsRepository.save(log);

    ticket.status = updateStatusDto.status;
    await this.ticketsRepository.save(ticket);

    return (await this.ticketsRepository.findOne({
      where: { id },
      relations: [
        'created_by',
        'created_by.role',
        'assigned_to',
        'assigned_to.role',
      ],
    }))!;
  }

  async remove(id: number): Promise<void> {
    const ticket = await this.ticketsRepository.findOne({ where: { id } });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    await this.ticketsRepository.remove(ticket);
  }
}
