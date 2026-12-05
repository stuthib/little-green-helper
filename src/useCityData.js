import { useEffect, useState } from 'react';

// Loads the city data saved by scripts/fetch-city-data.mjs.
export function useCityData() {
  const [state, setState] = useState({ status: 'loading', data: null });

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}city-data.json`)
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then((data) => setState({ status: 'ready', data }))
      .catch(() => setState({ status: 'error', data: null }));
  }, []);

  return state;
}
