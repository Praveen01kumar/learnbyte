import { PartialType } from '@nestjs/mapped-types';
import { CreateBookDto } from './create-book.dto';

// PartialType copies every rule from CreateBookDto and makes each field optional: perfect for PATCH.
export class UpdateBookDto extends PartialType(CreateBookDto) {}
