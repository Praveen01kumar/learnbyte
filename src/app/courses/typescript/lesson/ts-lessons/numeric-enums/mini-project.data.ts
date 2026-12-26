import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Greenhouse controller`,
  description: [
    `A greenhouse has a controller that reports its state as three numbers: a mode, a severity and a byte of flags. The program decodes such readings, ranks them and prints what the gardener needs to know.`,
    `All the uses of a number appear together. The mode is a code defined by the device, so its values are pinned and unknown ones are reported. The severity is a scale and gets sorted. The flags are bits. Try adding a fourth flag for the shade screen and send a reading with the value 9.`
  ],
  code: `enum Mode {
  Manual = 10,
  Automatic = 20,
  Night = 30,
}

enum Severity {
  Info = 1,
  Warning = 2,
  Alert = 3,
}

enum Device {
  None = 0,
  Pump = 1 << 0,
  Fan = 1 << 1,
  Heater = 1 << 2,
}

interface Reading {
  house: string;
  mode: number;
  severity: Severity;
  devices: Device;
}

const modes = new Set<number>([Mode.Manual, Mode.Automatic, Mode.Night]);

function modeName(code: number): string {
  return modes.has(code) ? Mode[code].toLowerCase() : \`unknown mode \${code}\`;
}

function runningDevices(devices: Device): string {
  const names = [Device.Pump, Device.Fan, Device.Heater]
    .filter((device) => (devices & device) === device)
    .map((device) => Device[device].toLowerCase());
  return names.length > 0 ? names.join(" and ") : "everything off";
}

function report(readings: Reading[], minimum: Severity): string[] {
  return readings
    .filter((reading) => reading.severity >= minimum)
    .sort((a, b) => b.severity - a.severity)
    .map(({ house, mode, severity, devices }) =>
      \`[\${Severity[severity]}] \${house}: \${modeName(mode)}, \${runningDevices(devices)}\`);
}

const readings: Reading[] = [
  { house: "Tomatoes", mode: 20, severity: Severity.Info, devices: Device.Pump },
  { house: "Orchids", mode: 30, severity: Severity.Alert, devices: Device.Fan | Device.Heater },
  { house: "Cacti", mode: 45, severity: Severity.Warning, devices: Device.None },
];

for (const line of report(readings, Severity.Warning)) {
  console.log(line);
}
readings[1].devices &= ~Device.Heater;
console.log("after switching off:", runningDevices(readings[1].devices));`,
  compilerResult: `No errors.`,
  output: `[Alert] Orchids: night, fan and heater
[Warning] Cacti: unknown mode 45, everything off
after switching off: fan`
};
