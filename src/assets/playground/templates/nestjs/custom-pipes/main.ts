// Pipes transform or validate one argument before the handler sees it.
// Here: a meeting room booking API with built-in pipes and two custom ones.
import 'reflect-metadata';
import { ArgumentMetadata, BadRequestException, Controller, DefaultValuePipe, Get, Injectable, Module, ParseArrayPipe, ParseBoolPipe, ParseEnumPipe, ParseIntPipe, PipeTransform, Query, Param } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

enum Floor {
  Ground = 'ground',
  First = 'first',
  Second = 'second',
}

// Custom pipe 1: turn "2026-12-24" into a real Date, or answer 400 with a clear message.
@Injectable()
class ParseDatePipe implements PipeTransform<string, Date> {
  transform(value: string, metadata: ArgumentMetadata): Date {
    const date = new Date(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())) {
      // metadata.data is the name used in @Query('date'), handy for the message.
      throw new BadRequestException(`${metadata.data ?? 'value'} must look like YYYY-MM-DD`);
    }
    return date;
  }
}

// Custom pipe 2: configurable through its constructor, so use it as an instance.
class ClampPipe implements PipeTransform<number, number> {
  constructor(private readonly min: number, private readonly max: number) {}
  transform(value: number): number {
    return Math.min(this.max, Math.max(this.min, value));
  }
}

// Room codes such as "R-204": normalise case, reject nonsense.
class RoomCodePipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const code = value.trim().toUpperCase();
    if (!/^R-\d{3}$/.test(code)) throw new BadRequestException(`"${value}" is not a room code (expected R-123)`);
    return code;
  }
}

@Controller('rooms')
class RoomsController {
  @Get(':code')
  details(@Param('code', RoomCodePipe) code: string) {
    return { code };
  }

  @Get()
  search(
    @Query('floor', new ParseEnumPipe(Floor)) floor: Floor,
    @Query('date', ParseDatePipe) date: Date,
    @Query('seats', new DefaultValuePipe(2), ParseIntPipe, new ClampPipe(1, 20)) seats: number,
    @Query('projector', new DefaultValuePipe(false), ParseBoolPipe) projector: boolean,
    @Query('tags', new ParseArrayPipe({ items: String, separator: ',', optional: true })) tags?: string[],
  ) {
    return {
      floor,
      dateIsDate: date instanceof Date,
      isoDate: date.toISOString().slice(0, 10),
      seats,
      projector,
      tags: tags ?? [],
    };
  }
}

@Module({ controllers: [RoomsController] })
class AppModule {}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(3000);

  const paths = [
    '/rooms?floor=first&date=2026-12-24',
    '/rooms?floor=second&date=2026-12-24&seats=500&projector=true&tags=quiet,whiteboard',
    '/rooms?floor=basement&date=2026-12-24',
    '/rooms?floor=first&date=24-12-2026',
    '/rooms?floor=first&date=2026-12-24&seats=many',
    '/rooms/r-204',
    '/rooms/lobby',
  ];
  for (const path of paths) {
    const res = await fetch('http://localhost:3000' + path);
    console.log(path, res.status, await res.text());
  }
  await app.close();
}

main();
