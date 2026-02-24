import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('roles')
export class Role {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ enum: ['MANAGER', 'SUPPORT', 'USER'] })
  @Column({ type: 'enum', enum: ['MANAGER', 'SUPPORT', 'USER'], unique: true })
  name: string;
}
