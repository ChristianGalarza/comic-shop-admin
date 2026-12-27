"use client";

import { useState } from "react";

interface Option {
  id: number;
  name: string;
}

interface SearchableSelectProps {
  id: string;
  label: string;
  options: Option[];
  value: number | null;
  onChange: (value: number | null) => void;
  isLoading?: boolean;
  placeholder?: string;
  clearable?: boolean;
  error?: string;
}

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export default function SearchableSelect({
  id,
  label,
  options,
  value,
  onChange,
  isLoading = false,
  placeholder = "Selecciona una opción...",
  clearable = false,
  error,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const selected = options.find((option) => option.id === value);
  const filtered = options.filter((option) =>
    normalize(option.name).includes(normalize(search)),
  );

  const open = () => {
    if (isOpen) return;
    setSearch("");
    setActiveIndex(0);
    setIsOpen(true);
  };

  const select = (optionId: number | null) => {
    onChange(optionId);
    setIsOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) return open();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) =>
        Math.min(Math.max(index + step, 0), Math.max(filtered.length - 1, 0)),
      );
      return;
    }
    if (event.key === "Enter" && isOpen) {
      event.preventDefault();
      if (filtered[activeIndex]) select(filtered[activeIndex].id);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block mb-1 font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={`${id}-options`}
          aria-activedescendant={
            isOpen && filtered[activeIndex]
              ? `${id}-option-${filtered[activeIndex].id}`
              : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={isLoading}
          placeholder={
            isLoading
              ? "Cargando..."
              : isOpen && selected
                ? selected.name
                : placeholder
          }
          value={isOpen ? search : (selected?.name ?? "")}
          onClick={open}
          onFocus={open}
          onBlur={() => setIsOpen(false)}
          onChange={(event) => {
            setSearch(event.target.value);
            setActiveIndex(0);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="border rounded w-full p-2 pr-16 bg-white"
        />
        {clearable && selected && (
          <button
            type="button"
            aria-label={`Quitar ${label.toLowerCase()}`}
            onClick={() => select(null)}
            className="absolute inset-y-0 right-8 px-2 text-gray-500 hover:text-black cursor-pointer"
          >
            ×
          </button>
        )}
        <svg
          aria-hidden="true"
          className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 9l6 6 6-6"
          />
        </svg>

        {isOpen && (
          <div
            id={`${id}-options`}
            role="listbox"
            aria-label={label}
            // Conserva el foco en el campo para que `onBlur` no cierre antes del clic.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute top-full left-0 right-0 mt-1 border border-gray-300 rounded bg-white shadow-lg z-50 max-h-60 overflow-y-auto"
          >
            {filtered.map((option, index) => (
              <div
                key={option.id}
                id={`${id}-option-${option.id}`}
                role="option"
                aria-selected={option.id === value}
                onClick={() => select(option.id)}
                className={`px-3 py-2 cursor-pointer transition-colors ${
                  option.id === value
                    ? "bg-blue-600 text-white"
                    : index === activeIndex
                      ? "bg-gray-100"
                      : "hover:bg-gray-100"
                }`}
              >
                {option.name}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-gray-500 text-sm">
                No hay resultados
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className="text-red-600 text-sm mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
