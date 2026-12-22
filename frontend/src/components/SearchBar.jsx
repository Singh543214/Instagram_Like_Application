"use client";

import { Search, X } from "lucide-react";

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search users",
  autoFocus = false,
  maxLength = 50,
  className = ""
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className={`relative w-full ${className}`}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A8A]"
        strokeWidth={1.8}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        maxLength={maxLength}
        aria-label={placeholder}
        className="h-[42px] w-full rounded-full bg-[#F1F2F4] pl-10 pr-9 text-sm text-[#262626] placeholder:text-[#8A8A8A] outline-none ring-1 ring-transparent transition focus:bg-white focus:ring-[#DBDBDB]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-[#DBDBDB] text-[#555555] transition hover:bg-[#C7C7C7]"
        >
          <X className="h-3 w-3" strokeWidth={2.5} />
        </button>
      )}
    </form>
  );
}

