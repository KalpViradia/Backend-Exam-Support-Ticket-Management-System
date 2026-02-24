import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { TicketComment } from './entities/comment.entity';
import { Ticket } from '../tickets/entities/ticket.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TicketComment, Ticket, User])],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}
