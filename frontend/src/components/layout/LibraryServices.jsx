import { useEffect, useState } from "react";
import { getLibraryServices } from "../../api/libraries";
import "./LibraryServices.css";

function LibraryServices({ libraryId }) {
  const [library, setLibrary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getLibraryServices(libraryId);
        if (!cancelled) setLibrary(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.status === 404 ? "Library not found." : err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [libraryId]);

  if (loading) return <p className="library-services-message">Loading...</p>;
  if (error) return <p className="library-services-message">{error}</p>;
  if (!library) return null;

  return (
    <section className="library-services">
      <h2 className="library-services-name">{library.name}</h2>
      <ul className="library-services-list">
        <li
          className={
            library.supports_borrowing
              ? "service-badge service-yes"
              : "service-badge service-no"
          }
        >
          {library.supports_borrowing
            ? "Take-home borrowing available"
            : "Take-home borrowing not available"}
        </li>
        <li
          className={
            library.supports_delivery
              ? "service-badge service-yes"
              : "service-badge service-no"
          }
        >
          {library.supports_delivery
            ? "Home delivery available"
            : "Home delivery not available"}
        </li>
      </ul>
    </section>
  );
}

export default LibraryServices;