import { useEffect, useState } from "react";
import { getLibraryLocation } from "../../api/libraries";
import "./LibraryLocation.css";

function LibraryLocation({ libraryId }) {
  const [library, setLibrary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getLibraryLocation(libraryId);
        if (!cancelled) setLibrary(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.status === 404 ? "Library location not found." : err.message);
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

  if (loading) return <p className="library-location-message">Loading...</p>;
  if (error) return <p className="library-location-message">{error}</p>;
  if (!library) return null;

  const addressParts = [
    library.address_line,
    library.area,
    library.city,
    library.district,
  ].filter(Boolean);

  const hasCoordinates =
    library.latitude !== null && library.longitude !== null;
  const directionsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${library.latitude},${library.longitude}`
    : null;

  return (
    <section className="library-location">
      <h2 className="library-location-name">{library.name}</h2>
      <p className="library-location-address">
        {addressParts.length > 0
          ? addressParts.join(", ")
          : "Address not available yet."}
      </p>
      {directionsUrl && (
        <a
          className="library-location-button"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions
        </a>
      )}
    </section>
  );
}

export default LibraryLocation;