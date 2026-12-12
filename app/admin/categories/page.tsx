"use client";

import { useEffect, useState } from "react";
import { PageHeader, EmptyState } from "@/components/dashboard-ui";
import { slugify } from "@/lib/slug";
import {
  type Category,
  createCategory,
  deleteCategory,
  listCategories,
} from "@/lib/categories";

const input =
  "h-10 w-full rounded-md border border-rule-strong bg-white px-3 text-[15px] outline-none focus:border-rust focus:ring-2 focus:ring-rust/25";

export default function CategoriesPage() {
  const [items, setItems] = useState<Category[] | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    listCategories()
      .then(setItems)
      .catch((err) => {
        console.error(err);
        setError("Could not load categories. Refresh the page to try again.");
      });
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const slug = slugify(name);
    if (!slug) {
      setError("Enter a name with letters or numbers.");
      return;
    }
    if (items?.some((c) => c.slug === slug)) {
      setError("A category with that name already exists.");
      return;
    }
    setBusy(true);
    try {
      await createCategory(name, description);
      setItems(await listCategories());
      setName("");
      setDescription("");
    } catch (err) {
      console.error(err);
      setError("Could not create the category. Try again.");
    }
    setBusy(false);
  }

  async function remove(slug: string) {
    setError("");
    try {
      const result = await deleteCategory(slug);
      if (!result.deleted) {
        setError(
          `${result.inUse} ${result.inUse === 1 ? "article uses" : "articles use"} this category, so it can't be deleted.`
        );
      } else {
        setItems((prev) => prev?.filter((c) => c.slug !== slug) ?? prev);
      }
    } catch (err) {
      console.error(err);
      setError("Could not delete the category. Try again.");
    }
    setConfirm(null);
  }

  return (
    <>
      <PageHeader
        title="Categories"
        description="Authors pick one category for each article. Readers browse by category."
      />

      <form onSubmit={add} className="mt-8 grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
        <div>
          <label htmlFor="cat-name" className="mb-1.5 block text-sm font-medium">
            Name
          </label>
          <input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            required
            className={input}
          />
        </div>
        <div>
          <label htmlFor="cat-desc" className="mb-1.5 block text-sm font-medium">
            Description (optional)
          </label>
          <input
            id="cat-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
            className={input}
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="h-10 rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {busy ? "Adding" : "Add category"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 text-sm text-alert">
          {error}
        </p>
      )}

      <div className="mt-8">
        {items === null && !error ? (
          <p className="text-sm text-ink-muted">Loading</p>
        ) : items && items.length === 0 ? (
          <EmptyState
            title="No categories yet"
            text="Add your first category above, for example Technology or Education."
          />
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {items?.map((c) => (
              <li
                key={c.slug}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4"
              >
                <div className="min-w-0">
                  <p className="font-medium">{c.name}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    /categories/{c.slug}
                    {c.description ? `, ${c.description}` : ""}
                  </p>
                </div>
                {confirm === c.slug ? (
                  <span className="flex items-center gap-3 text-sm">
                    <button
                      type="button"
                      onClick={() => remove(c.slug)}
                      className="font-medium text-alert hover:underline"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirm(null)}
                      className="text-ink-soft hover:text-ink"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirm(c.slug)}
                    className="text-sm text-ink-soft hover:text-alert"
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}