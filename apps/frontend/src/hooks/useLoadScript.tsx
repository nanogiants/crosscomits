import { useEffect, useState } from 'react';

export const useLoadScript = (src: string) => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const script = document.createElement('script');
    const body = document.getElementsByTagName('body')[0];

    script.src = src;
    body.appendChild(script);
    script.addEventListener('load', () => {
      setLoaded(true);
    });

    return () => {
      script.remove();
      setLoaded(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return loaded;
};
