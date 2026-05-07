// src/components/NominationsList.tsx
//
// Fetches and displays all nominations for a group, with VoteButton on each.
// Includes a category tab switcher (Movie / Food).
//
// Usage in your existing GroupPage.tsx:
//   <NominationsList groupId={groupId} userId={userId} />

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/clerk-react";
import { getNominations, deleteNomination, type Nomination } from "../utils/nominationsApi";
import VoteButton from "./VoteButton";
import NominateButton from "./NominateButton";

interface Props {
  groupId: number;
}

type Category = "movie" | "food";

export default function NominationsList({ groupId }: Props) {
  const { user } = useUser();
  const [category, setCategory] = useState<Category>("movie");
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getNominations(groupId, user.id, category);
      data.sort((a, b) => b.vote_count - a.vote_count || b.id - a.id);
      setNominations(data);
    } finally {
      setLoading(false);
    }
  }, [groupId, user, category]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleVoteChange = (nominationId: number, voted: boolean, count: number) => {
    setNominations((prev) =>
      [...prev]
        .map((n) => n.id === nominationId ? { ...n, vote_count: count, user_voted: voted } : n)
        .sort((a, b) => b.vote_count - a.vote_count || b.id - a.id)
    );
  };

  const handleDelete = async (nominationId: number) => {
    if (!user) return;
    try {
      await deleteNomination(nominationId, user.id);
      setNominations((prev) => prev.filter((n) => n.id !== nominationId));
    } catch {
      // silently ignore
    }
  };

  const leader = nominations[0];

  return (
    <div className="flex flex-col gap-4">
      {/* Category tabs + nominate button */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1 rounded-lg border border-green-900 bg-[#0a110a] p-1">
          {(["movie", "food"] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`
                rounded-md px-4 py-1.5 text-sm font-semibold capitalize transition-all duration-150
                ${category === cat ? "bg-green-500 text-black" : "text-gray-400 hover:text-white"}
              `}
            >
              {cat === "movie" ? "🎬 Movies" : "🍜 Food"}
            </button>
          ))}
        </div>

        {user && (
          <NominateButton groupId={groupId} onSuccess={fetch} />
        )}
      </div>

      {/* Leader banner */}
      {!loading && leader && leader.vote_count > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-yellow-700/60 bg-yellow-500/10 px-4 py-3">
          <span className="text-xl">👑</span>
          <div className="flex-1">
            <p className="text-xs text-yellow-600 uppercase tracking-wider font-semibold">Currently Leading</p>
            <p className="text-white font-semibold">{leader.title}</p>
          </div>
          <span className="text-sm text-yellow-500 font-semibold whitespace-nowrap">
            {leader.vote_count} vote{leader.vote_count !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading...</div>
      ) : nominations.length === 0 ? (
        <div className="py-12 text-center text-gray-500">
          <p className="text-3xl mb-3">{category === "movie" ? "🎬" : "🍜"}</p>
          <p>No {category} nominations yet. Be the first!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {nominations.map((nom, idx) => (
            <div
              key={nom.id}
              className={`
                flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors duration-150
                ${idx === 0 && nom.vote_count > 0
                  ? "border-yellow-700/50 bg-yellow-500/5"
                  : nom.user_voted
                  ? "border-green-700/50 bg-green-500/5"
                  : "border-green-900 bg-[#0d1a0d] hover:border-green-800"
                }
              `}
            >
              {/* Rank */}
              <span className="w-6 text-center text-sm font-bold text-gray-600 flex-shrink-0">
                {idx === 0 && nom.vote_count > 0 ? "👑" : `${idx + 1}`}
              </span>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{nom.title}</p>
                {nom.description && (
                  <p className="text-sm text-gray-500 truncate">{nom.description}</p>
                )}
                <p className="text-xs text-gray-600 mt-0.5">
                  by{" "}
                  <span className="text-gray-500">
                    {nom.user_id === user?.id ? "you" : nom.user_id.split("@")[0]}
                  </span>{" "}
                  · {nom.created_at}
                </p>
              </div>

              {/* Vote button */}
              {user && (
                <VoteButton
                  nominationId={nom.id}
                  userId={user.id}
                  initialCount={nom.vote_count}
                  initialVoted={nom.user_voted}
                  onChange={(voted, count) => handleVoteChange(nom.id, voted, count)}
                />
              )}

              {/* Delete (own nominations only) */}
              {nom.user_id === user?.id && (
                <button
                  onClick={() => handleDelete(nom.id)}
                  className="text-gray-700 hover:text-red-500 transition-colors text-sm px-1 flex-shrink-0"
                  title="Delete"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
