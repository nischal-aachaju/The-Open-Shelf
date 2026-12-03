// true  = use sample data (no backend needed)
// false = get the book from the backend
const useSampleData = true;

const sampleBooks = [
  { id: 1, author: "Siddhartha Vaidya", genre: "Fiction" },
  { id: 2, author: "Sunita Rai", genre: "Poetry" },
  { id: 3, author: "Prem Shrestha", genre: "History" }
];

async function getBook(id) {
  if (useSampleData) {
    return sampleBooks.find((b) => b.id === Number(id)) || null;
  }
  const response = await fetch(`/api/books/${encodeURIComponent(id)}`);
  if (!response.ok) return null;
  return response.json();
}

function showAuthorGenre(book) {
  const box = document.getElementById("author-genre");
  box.textContent = "";

  const genre = document.createElement("a");
  genre.className = "genre-pill";
  genre.textContent = book.genre || "No genre";
  genre.href = `catalogue.html?genre=${encodeURIComponent(book.genre || "")}`;

  const author = document.createElement("a");
  author.className = "author-name";
  author.textContent = book.author || "Unknown author";
  author.href = `catalogue.html?author=${encodeURIComponent(book.author || "")}`;

  box.append(genre, author);
}

async function loadAuthorGenre() {
  const box = document.getElementById("author-genre");
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    box.textContent = "No book selected.";
    return;
  }

  try {
    const book = await getBook(id);
    if (!book) {
      box.textContent = "Author and genre not found.";
      return;
    }
    showAuthorGenre(book);
  } catch (error) {
    box.textContent = "Could not load author and genre.";
  }
}

loadAuthorGenre();