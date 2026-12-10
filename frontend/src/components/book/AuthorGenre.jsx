import { useEffect, useState } from "react";
import "./AuthorGenre.css";

function AuthorGenre({ bookId }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAuthorGenre() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/books/${bookId}/author-genre`, {
          signal: controller.signal,
        });
        if (response.status === 404) {
          setError("Author and genre not found.");
          setLoading(false);
          return;
        }
        if (!response.ok) throw new Error("Request failed");
        setBook(await response.json());
        setLoading(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError("Could not load author and genre. Please try again.");
        setLoading(false);
      }
    }

    loadAuthorGenre();
    return () => controller.abort();
  }, [bookId]);

  if (loading) return <p className="author-genre-message">Loading...</p>;
  if (error) return <p className="author-genre-message">{error}</p>;
  if (!book) return null;

  return (
    <div className="author-genre">
      <a
        className="genre-pill"
        href={`/catalogue?genre=${encodeURIComponent(book.genre)}`}
      >
        {book.genre}
      </a>
      <a
        className="author-name"
        href={`/catalogue?author=${encodeURIComponent(book.author)}`}
      >
        {book.author}
      </a>
    </div>
  );
}

export default AuthorGenre;