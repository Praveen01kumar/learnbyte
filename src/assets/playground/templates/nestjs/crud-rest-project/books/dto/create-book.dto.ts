import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  author!: string;

  @IsInt()
  @Min(1400)
  @Max(2100)
  year!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  copies?: number;
}
