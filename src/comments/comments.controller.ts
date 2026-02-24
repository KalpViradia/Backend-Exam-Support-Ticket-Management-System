import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { Request } from 'express';
import { CommentsService } from './comments.service';
import { CommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { TicketComment } from './entities/comment.entity';
import { User } from '../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: User;
}

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post('tickets/:id/comments')
  @Roles('MANAGER', 'SUPPORT', 'USER')
  @ApiTags('Comments')
  @ApiOperation({ summary: 'Add comment to ticket' })
  @ApiParam({ name: 'id', type: 'integer' })
  @ApiResponse({ status: 201, description: 'Created', type: TicketComment })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  addComment(
    @Param('id', ParseIntPipe) ticketId: number,
    @Body() commentDto: CommentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.commentsService.addComment(ticketId, req.user, commentDto);
  }

  @Get('tickets/:id/comments')
  @Roles('MANAGER', 'SUPPORT', 'USER')
  @ApiTags('Comments')
  @ApiOperation({ summary: 'List comments for a ticket' })
  @ApiParam({ name: 'id', type: 'integer' })
  @ApiResponse({ status: 200, description: 'OK', type: [TicketComment] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  listComments(
    @Param('id', ParseIntPipe) ticketId: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.commentsService.listComments(ticketId, req.user);
  }

  @Patch('comments/:id')
  @Roles('MANAGER', 'SUPPORT', 'USER')
  @ApiTags('Comments')
  @ApiOperation({ summary: 'Edit comment (author or MANAGER)' })
  @ApiParam({ name: 'id', type: 'integer' })
  @ApiResponse({ status: 200, description: 'OK', type: TicketComment })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  editComment(
    @Param('id', ParseIntPipe) commentId: number,
    @Body() commentDto: CommentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.commentsService.editComment(commentId, req.user, commentDto);
  }

  @Delete('comments/:id')
  @Roles('MANAGER', 'SUPPORT', 'USER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiTags('Comments')
  @ApiOperation({ summary: 'Delete comment (author or MANAGER)' })
  @ApiParam({ name: 'id', type: 'integer' })
  @ApiResponse({ status: 204, description: 'No Content' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  deleteComment(
    @Param('id', ParseIntPipe) commentId: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.commentsService.deleteComment(commentId, req.user);
  }
}
