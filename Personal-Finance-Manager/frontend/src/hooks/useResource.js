import { useCallback, useEffect, useState } from "react";

export default function useResource(loadResource, dependencies = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    loadResource()
      .then((loadedData) => {
        if (!isCancelled) setData(loadedData);
      })
      .catch((loadError) => {
        if (!isCancelled) setError(loadError);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [...dependencies, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { data, error, isLoading, reload, setData };
}
