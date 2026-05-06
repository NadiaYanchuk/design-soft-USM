enum Genre {
    Fiction = "Fiction",
    NonFiction = "NonFiction",
    Science = "Science",
    History = "History",
}

class Book {
    id: number;
    title: string;
    author: string;
    price: number;   // float
    pages: number;   // int
    genre: Genre;
    
    constructor(id: number, title: string, author: string, price: number, pages: number, genre: Genre) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.price = price;
        this.pages = pages;
        this.genre = genre;
    }
}

/*
Старый вариант (bool-маска):

class BookFieldMask {
    showId: boolean;
    showTitle: boolean;
    showAuthor: boolean;
    showPrice: boolean;
    showPages: boolean;
    showGenre: boolean;

    constructor(
        showId: boolean,
        showTitle: boolean,
        showAuthor: boolean,
        showPrice: boolean,
        showPages: boolean,
        showGenre: boolean
    ) {
        this.showId = showId;
        this.showTitle = showTitle;
        this.showAuthor = showAuthor;
        this.showPrice = showPrice;
        this.showPages = showPages;
        this.showGenre = showGenre;
    }
}
*/

// битовая маска полей
enum BookFieldMask {
    None = 0,
    Id = 1 << 0,
    Title = 1 << 1,
    Author = 1 << 2,
    Price = 1 << 3,
    Pages = 1 << 4,
    Genre = 1 << 5,
}

// Абстракция базы данных
class BookDatabase {
    private books: Book[] = [];

    add(book: Book): void {
        this.books.push(book);
    }

    findByTitle(title: string): Book[] {
        const result: Book[] = [];
        for (const book of this.books) {
        if (book.title === title) {
            result.push(book);
        }
        }
        return result;
    }

    getAll(): Book[] {
        return this.books;
    }
}

/*
function printBook(book: Book, mask: BookFieldMask): void {
    console.log("--- Book ---");
    if (mask.showId) console.log("id:", book.id);
    if (mask.showTitle) console.log("title:", book.title);
    if (mask.showAuthor) console.log("author:", book.author);
    if (mask.showPrice) console.log("price:", book.price);
    if (mask.showPages) console.log("pages:", book.pages);
    if (mask.showGenre) console.log("genre:", book.genre);
}
*/

function hasField(mask: number, field: BookFieldMask): boolean {
    return (mask & field) !== 0;
}

function printBook(book: Book, mask: number): void {
    console.log("--- Book ---");
    if (hasField(mask, BookFieldMask.Id)) console.log("id:", book.id);
    if (hasField(mask, BookFieldMask.Title)) console.log("title:", book.title);
    if (hasField(mask, BookFieldMask.Author)) console.log("author:", book.author);
    if (hasField(mask, BookFieldMask.Price)) console.log("price:", book.price);
    if (hasField(mask, BookFieldMask.Pages)) console.log("pages:", book.pages);
    if (hasField(mask, BookFieldMask.Genre)) console.log("genre:", book.genre);
}

// ── Тесты ──────────────────────────────────────────────────

const db = new BookDatabase();

db.add(new Book(1, "Dune", "Frank Herbert", 9.99, 412, Genre.Fiction));
db.add(new Book(2, "A Brief History", "Stephen Hawking", 14.50, 212, Genre.Science));
db.add(new Book(3, "Dune", "Frank Herbert", 7.50, 412, Genre.Fiction));
db.add(new Book(4, "Sapiens", "Yuval Harari", 12.00, 443, Genre.History));
db.add(new Book(5, "Clean Code", "Robert Martin", 29.99, 431, Genre.NonFiction));

/*
const mask1 = new BookFieldMask(false, true, true, false, false, false);
const mask2 = new BookFieldMask(true, true, true, true, true, true);
const mask3 = new BookFieldMask(false, false, false, true, false, true);
*/

// Маска 1 - только название и автора
const mask1 = BookFieldMask.Title | BookFieldMask.Author; //000010 | 000100
console.log("=== Все книги (title + author) ===");
for (const book of db.getAll()) {
  printBook(book, mask1);
}

// Маска 2 - все поля
const mask2 = BookFieldMask.Id | BookFieldMask.Title | BookFieldMask.Author | BookFieldMask.Price | BookFieldMask.Pages | BookFieldMask.Genre;
console.log("\n=== Поиск по названию 'Dune' (все поля) ===");
const found = db.findByTitle("Dune");
for (const book of found) {
  printBook(book, mask2);
}

// Маска 3 - цена и жанр
const mask3 = BookFieldMask.Price | BookFieldMask.Genre;
console.log("\n=== Все книги (price + genre) ===");
for (const book of db.getAll()) {
  printBook(book, mask3);
}

// ── Допы ──────────────────────────────────────────────────
// Done: Переделайте маску полей на основе битов.