// DTO validation for a ride booking API: class-validator decorators + ValidationPipe.
import 'reflect-metadata';
import { Body, Controller, Get, Module, Post, Query, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Length, Max, Min, ValidateNested, validate } from 'class-validator';

enum RideType {
  Mini = 'mini',
  Sedan = 'sedan',
  Auto = 'auto',
}

class Location {
  @IsString()
  @IsNotEmpty()
  area!: string;

  @IsInt()
  @Min(100000)
  @Max(999999)
  pincode!: number;
}

class BookRideDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(3, 30)
  riderName!: string;

  @IsEnum(RideType)
  type!: RideType;

  @ValidateNested()
  @Type(() => Location)
  pickup!: Location;

  @ValidateNested({ each: true })
  @Type(() => Location)
  @ArrayMinSize(1)
  stops!: Location[];

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(4)
  seats?: number = 1;
}

class ListRidesQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;
}

@Controller('rides')
class RidesController {
  @Post()
  book(@Body() dto: BookRideDto) {
    // With transform: true, dto is a real BookRideDto instance and nested objects are Locations too.
    return { instanceOfDto: dto instanceof BookRideDto, pickupIsLocation: dto.pickup instanceof Location, dto };
  }

  @Get()
  list(@Query() query: ListRidesQuery) {
    return { page: query.page, typeofPage: typeof query.page };
  }
}

@Module({ controllers: [RidesController] })
class AppModule {}

async function send(method: string, path: string, body?: unknown): Promise<void> {
  const res = await fetch('http://localhost:3000' + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  console.log(`${method} ${path} -> ${res.status}`);
  console.log(JSON.stringify(await res.json(), null, 2));
}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  // whitelist drops unknown fields, forbidNonWhitelisted turns them into errors, transform builds real class instances.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.listen(3000);

  console.log('1) a good booking (name is trimmed, seats defaults to 1)');
  await send('POST', '/rides', {
    riderName: '  Kavya Menon ',
    type: 'sedan',
    pickup: { area: 'Indiranagar', pincode: 560038 },
    stops: [{ area: 'Whitefield', pincode: 560066 }],
  });

  console.log('2) top-level mistakes, one message per broken rule');
  await send('POST', '/rides', { riderName: 'Jo', type: 'bike', pickup: { area: 'MG Road', pincode: 560001 }, stops: [] });

  console.log('3) nested mistakes get a path prefix, and unknown fields are rejected');
  await send('POST', '/rides', {
    riderName: 'Kavya Menon',
    type: 'mini',
    pickup: { area: '', pincode: 12 },
    stops: [{ area: 'Hebbal', pincode: 560024 }, { area: 'Yelahanka', pincode: 'abc' }],
    coupon: 'FREE100',
  });

  console.log('4) query strings are text; @Type(() => Number) converts them');
  await send('GET', '/rides?page=3');
  await send('GET', '/rides?page=zero');

  await app.close();

  // class-validator also works on its own, without Nest. The result is a list of ValidationError objects.
  const draft = new Location();
  draft.area = 'Koramangala';
  draft.pincode = 5;
  const errors = await validate(draft);
  console.log('standalone validate():', errors.length, 'error');
  console.log(errors[0].property, errors[0].constraints);
}

main();
