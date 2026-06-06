import { IsString, IsNotEmpty, IsEnum, IsOptional, IsISO8601 } from 'class-validator';

export class CreateInterviewDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsISO8601()
  date: string;

  @IsEnum(['phone', 'video', 'onsite', 'take-home', 'other'])
  type: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
