export function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form action="/search" role="search" className="flex max-w-xl gap-2">
      <label htmlFor="q" className="sr-only">
        Search articles
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        maxLength={80}
        placeholder="Search articles"
        className="h-11 min-w-0 flex-1 rounded-md border border-rule-strong bg-white px-3.5 text-[15px] outline-none transition-colors placeholder:text-ink-muted/60 hover:border-ink-muted focus:border-rust focus:ring-2 focus:ring-rust/25"
      />
      <button
        type="submit"
        className="h-11 rounded-md bg-ink px-4 text-[15px] font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2"
      >
        Search
      </button>
    </form>
  );
}