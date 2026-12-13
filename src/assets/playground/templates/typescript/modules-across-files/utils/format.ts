// One default export and one named export, so main.ts can show both import styles.

export default function formatMoney(amount: number): string {
  return `Rs ${amount.toFixed(2)}`;
}

export function padRight(text: string, width: number): string {
  return text.padEnd(width, ' ');
}
