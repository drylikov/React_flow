import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import './styles.css';

function Coverflow({ dataUrl = '/albums.json' }) {
  const [albums, setAlbums] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(dataUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setAlbums(data);

        if (Array.isArray(data)) {
          data.forEach((album) => {
            if (album.image_url) {
              fetch(album.image_url, { priority: 'low', mode: 'no-cors' }).catch(
                (prefetchError) => {
                  console.warn(
                    `Error prefetching image ${album.image_url}:`,
                    prefetchError
                  );
                }
              );
            }
          });
        }
      })
      .catch((fetchError) => {
        console.error('Error fetching albums:', fetchError);
        setError(fetchError.message);
      });
  }, [dataUrl]);

  if (error) {
    return <div className="error-message">Error loading albums: {error}</div>;
  }

  if (albums.length === 0) {
    return <div className="loading-message">Loading albums...</div>;
  }

  return (
    <div className="cards-wrapper">
      <ul className="cards">
        {albums.map((album, index) => (
          <li key={album.position || index} className="card">
            <img
              draggable={false}
              src={album.image_url}
              alt={`${album.title} by ${album.artists}`}
              width={600}
              height={600}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

Coverflow.propTypes = {
  dataUrl: PropTypes.string,
};

export default Coverflow;
