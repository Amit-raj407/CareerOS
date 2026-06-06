import { IsEnum } from 'class-validator';

export class MovePhaseDto {
  @IsEnum(['wishlist', 'applied', 'phone', 'interview', 'offer', 'rejected'])
  destinationPhase: string;
}
