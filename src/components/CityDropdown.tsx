import { useState, useRef, useEffect } from 'react';
import { Search, Plus, Check, MapPin, Trash2 } from 'lucide-react';
import type { SavedCity } from '../types';
import { searchCities } from '../weatherApi';

interface Props {
  cities: SavedCity[];
  activeCityId: number | null;
  onSelect: (city: SavedCity) => void;
  onAdd: (city: SavedCity) => void;
  onRemove: (id: number) => void;
  onClose: () => void;
}

export default function CityDropdown({ cities, activeCityId, onSelect, onAdd, onRemove, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SavedCity[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await searchCities(query);
        setResults(res);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  }, [query]);

  const isSaved = (r: SavedCity) => cities.some((c) => c.id === r.id);

  return (
    <>
      <div className="dropdown-backdrop" onClick={onClose} />
      <div className="dropdown-menu glass-elevated">
        <div className="dropdown-header">Выбор города</div>
        <div className="search-input-wrap">
          <input
            ref={inputRef}
            className="search-input"
            placeholder="Поиск города..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
          />
          <button className="search-btn" onClick={() => query && searchCities(query)}>
            <Search />
          </button>
        </div>

        {query.trim() && results.length > 0 && (
          <div className="search-results">
            <div className="dropdown-header" style={{ padding: '4px 8px' }}>Результаты поиска</div>
            {results.map((r) => {
              const saved = isSaved(r);
              return (
                <button
                  key={r.id}
                  className="city-item"
                  onClick={() => {
                    if (!saved) onAdd(r);
                    onSelect(r);
                    onClose();
                  }}
                >
                  <MapPin size={18} stroke="var(--accent)" />
                  <div className="city-info">
                    <div className="ci-name">{r.name}</div>
                    <div className="ci-sub">{[r.admin1, r.country].filter(Boolean).join(', ')}</div>
                  </div>
                  {saved ? (
                    <Check className="check-icon" />
                  ) : (
                    <Plus size={18} stroke="var(--accent)" strokeWidth={2.5} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {query.trim() && !searching && results.length === 0 && (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--on-surface-variant)', fontSize: 14 }}>
            Ничего не найдено
          </div>
        )}

        {!query.trim() && (
          <div className="city-list">
            <div className="dropdown-header" style={{ padding: '4px 8px' }}>
              Сохранённые города
            </div>
            {cities.length === 0 && (
              <div style={{ padding: '16px', textAlign: 'center', color: 'var(--on-surface-variant)', fontSize: 14 }}>
                Нет сохранённых городов. Найдите через поиск выше.
              </div>
            )}
            {cities.map((c) => (
              <div
                key={c.id}
                className={`city-item ${c.id === activeCityId ? 'active-city' : ''}`}
                style={{ display: 'flex', cursor: 'pointer' }}
                onClick={() => { onSelect(c); onClose(); }}
              >
                <MapPin size={18} stroke="var(--accent)" />
                <div className="city-info">
                  <div className="ci-name">{c.name}</div>
                  <div className="ci-sub">{[c.admin1, c.country].filter(Boolean).join(', ')}</div>
                </div>
                {c.id === activeCityId && <Check className="check-icon" />}
                <button
                  className="remove-btn"
                  onClick={(e) => { e.stopPropagation(); onRemove(c.id); }}
                  aria-label="Удалить"
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
