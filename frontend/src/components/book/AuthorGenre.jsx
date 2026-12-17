import { useEffect, useState } from "react";
import { getAuthorGenre } from "../../api/books";
import "./AuthorGenre.css";

function AuthorGenre({ bookId }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getAuthorGenre(bookId);
        if (!cancelled) setBook(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.status === 404 ? "Author and genre not found." : err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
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