class User {
  constructor(id, name) {
    if (new.target === User) {
      throw new Error("User is an abstract class.");
    }
    this.id = id;
    this.name = name;
    this.borrowedBooks = [];
  }

  notify(message) {
    console.log(`Notification for ${this.name}: ${message}`);
  }
}
class Student extends User {
  constructor(id, name) {
    super(id, name);
    this.type = "Student";
  }
}

class Teacher extends User {
  constructor(id, name) {
    super(id, name);
    this.type = "Teacher";
  }
}
class UserFactory {
  static createUser(type, id, name) {
    switch (type) {
      case "student":
        return new Student(id, name);

      case "teacher":
        return new Teacher(id, name);

      default:
        throw new Error("Invalid user type");
    }
  }
}
class Book {
  constructor(id, title, author) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.isBorrowed = false;
  }
}
class BorrowTransaction {
  constructor(user, book) {
    this.user = user;
    this.book = book;
    this.borrowDate = new Date();
    this.returned = false;
    this.overdue = false;
  }

  markReturned() {
    this.returned = true;
  }

  markOverdue() {
    this.overdue = true;
  }
}
class LibrarySystem {
  constructor() {
    if (LibrarySystem.instance) {
      return LibrarySystem.instance;
    }

    this.users = [];
    this.books = [];
    this.transactions = [];

    LibrarySystem.instance = this;
  }

  static getInstance() {
    if (!LibrarySystem.instance) {
      LibrarySystem.instance = new LibrarySystem();
    }
    return LibrarySystem.instance;
  }

  addUser(user) {
    this.users.push(user);
  }

  addBook(book) {
    this.books.push(book);
  }

  borrowBook(userId, bookId) {
    const user = this.users.find(u => u.id === userId);
    const book = this.books.find(b => b.id === bookId);

    if (!user || !book) {
      console.log("User or Book not found");
      return;
    }

    if (book.isBorrowed) {
      console.log("Book already borrowed");
      return;
    }

    const transaction = new BorrowTransaction(user, book);

    book.isBorrowed = true;
    user.borrowedBooks.push(book);

    this.transactions.push(transaction);

    console.log(`${user.name} borrowed "${book.title}"`);
  }

  returnBook(userId, bookId) {
    const transaction = this.transactions.find(
      t => t.user.id === userId && t.book.id === bookId && !t.returned
    );

    if (!transaction) {
      console.log("Transaction not found");
      return;
    }

    transaction.markReturned();

    transaction.book.isBorrowed = false;

    transaction.user.borrowedBooks =
      transaction.user.borrowedBooks.filter(b => b.id !== bookId);

    console.log(`${transaction.user.name} returned "${transaction.book.title}"`);
  }

  viewBorrowedBooks(userId) {
    const user = this.users.find(u => u.id === userId);

    if (!user) return;

    console.log(`Books borrowed by ${user.name}:`);

    user.borrowedBooks.forEach(book =>
      console.log(`${book.title} by ${book.author}`)
    );
  }

  checkOverdueBooks() {
    this.transactions.forEach(transaction => {
      if (!transaction.returned) {
        transaction.markOverdue();
        transaction.user.notify(
          `The book "${transaction.book.title}" is overdue!`
        );
      }
    });
  }
}
