'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { adminFetch } from './adminFetch';

const API = process.env.NEXT_PUBLIC_API_URL;

export function useCMS(pageKey, defaultData) {
  const [data, setData] = useState(defaultData);
  const [toast, setToast] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    fetch(`${API}/cms/${pageKey}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => { if (json?.content) setData(json.content); })
      .catch(() => {});
  }, [pageKey]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 2800);
  }, []);

  const save = useCallback(
    (override) => {
      const toSave = override ?? data;
      adminFetch(`${API}/cms/${pageKey}`, {
        method: 'PUT',
        body: JSON.stringify({ content: toSave }),
      })
        .then((res) => {
          if (!res.ok) throw new Error();
          showToast('Changes saved');
        })
        .catch(() => showToast('Error: could not save. Is the backend running?'));
    },
    [data, pageKey, showToast]
  );

  return { data, setData, toast, showToast, save };
}
