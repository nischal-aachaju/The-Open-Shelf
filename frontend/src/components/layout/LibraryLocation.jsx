import { useEffect, useState } from "react";
import "./LibraryLocation.css";

function LibraryLocation({ libraryId }) {
  const [library, setLibrary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLocation() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/libraries/${libraryId}/location`, {
          signal: controller.signal,
        });
        if (response.status === 404) {
          setError("Library location not found.");
          setLoading(false);
          return;
        }
        if (!response.ok) throw new Error("Request failed");
        setLibrary(await response.json());
        setLoading(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError("Could not load the library location. Please try again.");
        setLoading(false);
      }
    }

    loadLocation();
    return () => controller.abort();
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