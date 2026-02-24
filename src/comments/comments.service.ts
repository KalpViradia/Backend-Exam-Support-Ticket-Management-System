import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketComment } from './entities/comment.entity';
import { Ticket } from '../tickets/entities/ticket.entity';
import { User } from '../users/entities/user.entity';
import { CommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(TicketComment)
    private commentsRepository: Repository<TicketComment>,
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
  ) {}

  private async getTicketOrFail(ticketId: number): Promise<Ticket> {
    const ticket = await this.ticketsRepository.findOne({
      where: { id: ticketId },
      relations: ['created_by', 'assigned_to'],
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  private checkTicketAccess(ticket: Ticket, user: User): void {
    const roleName = user.role.name;
    if (roleName === 'MANAGER') return;
    if (roleName === 'SUPPORT' && ticket.assigned_to?.id === user.id) return;
    if (roleName === 'USER' && ticket.created_by?.id === user.id) return;
    throw new ForbiddenException('You do not have access to this ticket');
  }

  async addComment(
    ticketId: number,
    user: User,
    dto: CommentDto,
  ): Promise<TicketComment> {
    const ticket = await this.getTicketOrFail(ticketId);
    this.checkTicketAccess(ticket, user);

    const comment = this.commentsRepository.create({
      ticket: ticket,
      user: user,
      comment: dto.comment,
    });
    const saved = await this.commentsRepository.save(comment);
    return (await this.commentsRepository.findOne({
      where: { id: saved.id },
      relations: ['user', 'user.role'],
    }))!;
  }

  async listComments(ticketId: number, user: User): Promise<TicketComment[]> {
    const ticket = await this.getTicketOrFail(ticketId);
    this.checkTicketAccess(ticket, user);

    return this.commentsRepository.find({
      where: { ticket: { id: ticketId } },
      relations: ['user', 'user.role'],
      order: { created_at: 'ASC' },
    });
  }

  async editComment(
    commentId: number,
    user: User,
    dto: CommentDto,
  ): Promise<TicketComment> {
    const comment = await this.commentsRepository.findOne({
      where: { id: commentId },
      relations: ['user', 'user.role'],
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (user.role.name !== 'MANAGER' && comment.user.id !== user.id) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    comment.comment = dto.comment;
    await this.commentsRepository.save(comment);
    return (await this.commentsRepository.findOne({
      where: { id: commentId },
      relations: ['user', 'user.role'],
    }))!;
  }

  async deleteComment(commentId: number, user: User): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      where: { id: commentId },
      relations: ['user', 'user.role'],
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (user.role.name !== 'MANAGER' && comment.user.id !== user.id) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentsRepository.remove(comment);
  }
}
