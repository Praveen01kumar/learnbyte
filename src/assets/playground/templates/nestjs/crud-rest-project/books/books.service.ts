import { Injectable, NotFoundException } from '@nestjs/common';
import { Book } from './book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  // The in-memory "table". Swap this for a repository later without touching the controller.
  private books: Book[] = [
    { id: 1, title: 'Godaan', author: 'Premchand', year: 1936, copies: 2 },
    { id: 2, title: 'Malgudi Days', author: 'R. K. Narayan', year: 1943, copies: 4 },
    { id: 3, title: 'Gitanjali', author: 'Rabindranath Tagore', year: 1910, copies: 1 },
  ];
  private nextId = 4;

  findAll(author?: string): Book[] {
    return author ? this.books.filter((b) => b.author === author) : this.books;
  }

  findOne(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) throw new NotFoundException(`Book #${id} not found`);
    return book;
  }

  create(dto: CreateBookDto): Book {
    // Pick the fields one by one: optional DTO fields can be present as undefined, and spreading them would overwrite defaults.
    const book: Book = { id: this.nextId++, title: dto.title, author: dto.author, year: dto.year, copies: dto.copies ?? 1 };
    this.books.push(book);
    return book;
  }

  update(id: number, dto: UpdateBookDto): Book {
    const book = this.findOne(id);
    // A DTO built by ValidationPipe can carry keys whose value is undefined (class fields are defined on every instance).
    // Copy only what the client really sent, otherwise PATCH would wipe the other fields.
    const changes = Object.fromEntries(Object.entries(dto).filter(([, value]) => value !== undefined));
    Object.assign(book, changes);
    return book;
  }

  remove(id: number): void {
    const book = this.findOne(id);
    this.books = this.books.filter((b) => b !== book);
  }
}
