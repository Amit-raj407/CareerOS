import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsArray,
  IsUrl,
  Matches,
} from 'class-validator';

export class CreateApplicationDto {
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  role: string;

  @IsOptional()
  @IsString()
  salaryRange?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsEnum(['remote', 'hybrid', 'onsite'])
  locationType: string;

  @IsOptional()
  @IsUrl({}, { message: 'jobUrl must be a valid URL' })
  jobUrl?: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'appliedDate must be YYYY-MM-DD' })
  appliedDate: string;

  @IsEnum(['wishlist', 'applied', 'phone', 'interview', 'offer', 'rejected'])
  phase: string;

  @IsEnum(['active', 'offered', 'rejected', 'ghosted', 'withdrawn'])
  status: string;

  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @IsOptional()
  @IsString()
  notes?: string;
}
