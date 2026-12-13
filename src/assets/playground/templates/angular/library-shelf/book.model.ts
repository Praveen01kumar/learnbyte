export type BookStatus = 'available' | 'borrowed' | 'reserved';

export interface Book {
  id: number;
  title: string;
  author: string;
  status: BookStatus;
}
