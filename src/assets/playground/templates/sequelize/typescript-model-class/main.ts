import {
  Sequelize,
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  NonAttribute,
  Op,
} from 'sequelize';

const sequelize = new Sequelize('sqlite::memory:', { logging: false });

// The two generics on Model describe a row as it is READ (InferAttributes) and
// as it is passed to create() (InferCreationAttributes). CreationOptional marks
// fields the database or a default fills in, so you don't have to pass them.
class Clinic extends Model<InferAttributes<Clinic>, InferCreationAttributes<Clinic>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare city: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

type AppointmentStatus = 'booked' | 'completed' | 'cancelled';

class Appointment extends Model<InferAttributes<Appointment>, InferCreationAttributes<Appointment>> {
  declare id: CreationOptional<number>;
  declare patientName: string;
  declare reason: string;
  declare status: CreationOptional<AppointmentStatus>;
  declare minutes: CreationOptional<number>;
  declare clinicId: number;

  // Not a column. NonAttribute keeps it out of InferAttributes, so create()
  // never asks for it. It is filled when you use include: Clinic.
  declare clinic?: NonAttribute<Clinic>;

  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  // Plain TypeScript methods can live on the model class.
  get isOpen(): NonAttribute<boolean> {
    return this.status === 'booked';
  }
}

// init() still takes the runtime column definitions; the class only supplies types.
Clinic.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, modelName: 'Clinic', tableName: 'clinics' }
);

Appointment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    patientName: { type: DataTypes.STRING, allowNull: false },
    reason: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'booked' },
    minutes: { type: DataTypes.INTEGER, defaultValue: 30 },
    clinicId: { type: DataTypes.INTEGER, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, modelName: 'Appointment', tableName: 'appointments' }
);

Clinic.hasMany(Appointment, { foreignKey: 'clinicId', as: 'appointments' });
Appointment.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

async function main(): Promise<void> {
  await sequelize.sync({ force: true });

  const harbour = await Clinic.create({ name: 'Harbour Street Clinic', city: 'Cork' });
  const hillside = await Clinic.create({ name: 'Hillside Surgery', city: 'Galway' });

  // clinicId is required, everything marked CreationOptional is not.
  await Appointment.bulkCreate([
    { patientName: 'M. Walsh', reason: 'Annual check-up', clinicId: harbour.id },
    { patientName: 'P. Okafor', reason: 'Flu symptoms', clinicId: harbour.id, minutes: 15 },
    { patientName: 'S. Lindqvist', reason: 'Vaccination', clinicId: hillside.id, status: 'completed', minutes: 10 },
  ]);

  // findAll() is typed: rows is Appointment[], so p.minutes is a number.
  const open = await Appointment.findAll({ where: { status: 'booked' }, order: [['minutes', 'ASC']] });
  const totalMinutes: number = open.reduce((sum, a) => sum + a.minutes, 0);
  console.log('open appointments:', open.map((a) => `${a.patientName} (${a.minutes} min)`));
  console.log('minutes booked:', totalMinutes);

  // findOne returns Appointment | null, so TypeScript makes you handle the miss.
  const lookup = await Appointment.findOne({ where: { patientName: { [Op.like]: 'P.%' } } });
  if (lookup === null) throw new Error('expected to find P. Okafor');
  lookup.status = 'cancelled';
  await lookup.save();
  console.log(lookup.patientName, 'isOpen ->', lookup.isOpen);

  // include: the association alias is typed as an optional property.
  const withClinic = await Appointment.findAll({
    include: [{ model: Clinic, as: 'clinic' }],
    order: [['id', 'ASC']],
  });
  for (const a of withClinic) {
    console.log(`${a.patientName} @ ${a.clinic?.name ?? 'unknown'} [${a.status}]`);
  }

  // toJSON() keeps the typed shape of a plain row.
  const row = (await Clinic.findByPk(harbour.id))?.toJSON();
  console.log(row?.name, '-', row?.city);
}

main().catch((err: unknown) => {
  console.error('failed:', err);
});
