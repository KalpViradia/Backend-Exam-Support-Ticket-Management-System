import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'User 1' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'user1@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'USER', enum: ['MANAGER', 'SUPPORT', 'USER'] })
  @IsString()
  @IsNotEmpty()
  role: string;
}
