// src/components/NominateButton.tsx
//
// Drop-in replacement for the existing "Nominate Movie" button on each group row.
// Now supports both Movies and Food, and posts to the new nominations API.
//
// Usage:
//   <NominateButton groupId={group.id} userId={userId} onSuccess={() => {}} />

import { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { createNomination } from "../utils/nominationsApi";

interface Props {
  groupId: number;
  /** optional: called after a nomination is successfully created */
  onSuccess?: () => void;
}

type Category = "movie" | "food";

export default function NominateButton({ groupId, onSuccess }: Props) {
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Category>("movie");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setTitle("");
    setDescription("");
    setError("");
    setCategory("movie");
  };

  const handleOpen = () => {
    reset();
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!user) return;

    setLoading(true);
    setError("");
    try {
      await createNomination(
        groupId,
        user.id,
        category,
        title.trim(),
        description.trim() || undefined
      );
      handleClose();
      onSuccess?.();
    } catch {
      setError("Failed to add nomination. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Trigger button — matches existing "Nominate Movie" style ── */}
      <button
        onClick={handleOpen}
        className="
          px-4 py-2 rounded-lg border border-green-500 text-white font-semibold
          text-sm bg-transparent hover:bg-green-500/10
          transition-colors duration-150 whitespace-nowrap
        "
      >
        Nominate
      </button>

      {/* ── Modal overlay ── */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
          onClick={handleClose}
        >
          <div
            className="w-full max-w-md rounded-xl border border-green-700 bg-[#0d1a0d] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-green-400">Add a Nomination</h2>
              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-white transition-colors text-lg leading-none"
              >
                ✕
              </button>
            </div>

            {/* Category toggle */}
            <div className="mb-5 flex gap-2 rounded-lg bg-[#0a110a] p-1 border border-green-900">
              {(["movie", "food"] as Category[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`
                    flex-1 rounded-md py-2 text-sm font-semibold capitalize transition-all duration-150
                    ${
                      category === cat
                        ? "bg-green-500 text-black"
                        : "text-gray-400 hover:text-white"
                    }
                  `}
                >
                  {cat === "movie" ? "🎬 Movie" : "🍜 Food"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Title */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  {category === "movie" ? "Movie Title" : "Restaurant or Dish"}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setError(""); }}
                  placeholder={category === "movie" ? "e.g. Interstellar" : "e.g. Din Tai Fung"}
                  autoFocus
                  className="
                    w-full rounded-lg border border-green-900 bg-[#0a110a]
                    px-4 py-3 text-white placeholder-gray-600
                    focus:border-green-500 focus:outline-none
                    transition-colors duration-150
                  "
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Description{" "}
                  <span className="normal-case font-normal text-gray-600">(optional)</span>
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    category === "movie"
                      ? "e.g. Sci-fi epic, Christopher Nolan"
                      : "e.g. Best dumplings in the city"
                  }
                  className="
                    w-full rounded-lg border border-green-900 bg-[#0a110a]
                    px-4 py-3 text-white placeholder-gray-600
                    focus:border-green-500 focus:outline-none
                    transition-colors duration-150
                  "
                />
              </div>

              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="
                    flex-1 rounded-lg border border-green-900 py-2.5 text-sm
                    font-semibold text-gray-400 hover:text-white hover:border-green-700
                    transition-colors duration-150
                  "
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="
                    flex-1 rounded-lg bg-green-500 py-2.5 text-sm font-bold
                    text-black hover:bg-green-400 disabled:opacity-50
                    disabled:cursor-not-allowed transition-colors duration-150
                  "
                >
                  {loading ? "Adding..." : "Add Nomination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
