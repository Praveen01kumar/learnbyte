// A plain class that describes one catalogue row. In a database project this would be an ORM entity.
export class Book {
  id!: number;
  title!: string;
  author!: string;
  year!: number;
  copies!: number;
}
