// Your first NestJS controller: a small clinic appointment book.
// Stays running — use the HTTP Client panel to call http://localhost:3000/appointments
// (the script also calls itself a few times so you can see the shapes of the responses).
import 'reflect-metadata';
import { Body, Controller, Delete, Get, HttpCode, Module, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

interface Appointment {
  id: number;
  patient: string;
  doctor: string;
  slot: string;
}

interface NewAppointment {
  patient: string;
  doctor: string;
  slot: string;
}

// @Controller('appointments') gives every route in this class the /appointments prefix.
@Controller('appointments')
class AppointmentsController {
  private nextId = 3;
  private appointments: Appointment[] = [
    { id: 1, patient: 'Meera Nair', doctor: 'Dr. Rao', slot: '09:30' },
    { id: 2, patient: 'Arun Das', doctor: 'Dr. Iyer', slot: '10:15' },
  ];

  // GET /appointments or GET /appointments?doctor=Dr.%20Rao
  @Get()
  list(@Query('doctor') doctor?: string): Appointment[] {
    if (!doctor) return this.appointments;
    return this.appointments.filter((a) => a.doctor === doctor);
  }

  // Route params always arrive as strings, so convert before comparing.
  @Get(':id')
  findOne(@Param('id') id: string): Appointment {
    const found = this.appointments.find((a) => a.id === Number(id));
    if (!found) throw new NotFoundException(`No appointment with id ${id}`);
    return found;
  }

  // POST answers 201 Created by default, GET answers 200.
  @Post()
  create(@Body() body: NewAppointment): Appointment {
    const appointment: Appointment = { id: this.nextId++, ...body };
    this.appointments.push(appointment);
    return appointment;
  }

  // @HttpCode overrides the default status. 204 means "done, nothing to send back".
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string): void {
    const index = this.appointments.findIndex((a) => a.id === Number(id));
    if (index === -1) throw new NotFoundException(`No appointment with id ${id}`);
    this.appointments.splice(index, 1);
  }
}

@Module({ controllers: [AppointmentsController] })
class AppModule {}

async function call(method: string, path: string, body?: object): Promise<void> {
  const res = await fetch('http://localhost:3000' + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  console.log(`${method} ${path} -> ${res.status}`, await res.text());
}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);

  await call('GET', '/appointments');
  await call('GET', '/appointments?doctor=Dr.%20Rao');
  await call('GET', '/appointments/42');
  await call('POST', '/appointments', { patient: 'Sana Khan', doctor: 'Dr. Rao', slot: '11:00' });
  await call('DELETE', '/appointments/1');
  await call('GET', '/appointments');
  await call('GET', '/billing'); // no such route: Nest answers with its own 404 JSON

  console.log('Server is still listening on port 3000.');
}

main();
