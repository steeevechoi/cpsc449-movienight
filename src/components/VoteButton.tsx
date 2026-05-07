// src/components/VoteButton.tsx
//
// Upvote toggle for a single nomination. Handles optimistic UI update.
//
// Usage:
//   <VoteButton
//     nominationId={nom.id}
//     userId={userId}
//     initialCount={nom.vote_count}
//     initialVoted={nom.user_voted}
//   />

import { useState } from "react";
import { toggleVote } from "../utils/nominationsApi";

interface Props {
  nominationId: number;
  userId: string;
  initialCount: number;
  initialVoted: boolean;
  /** optional: called with updated {voted, vote_count} after successful toggle */
  onChange?: (voted: boolean, count: number) => void;
}

export default function VoteButton({
  nominationId,
  userId,
  initialCount,
  initialVoted,
  onChange,
}: Props) {
  const [voted, setVoted] = useState(initialVoted);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;

    // Optimistic update
    const nextVoted = !voted;
    const nextCount = nextVoted ? count + 1 : count - 1;
    setVoted(nextVoted);
    setCount(nextCount);
    setLoading(true);

    try {
      const result = await toggleVote(nominationId, userId);
      setVoted(result.voted);
      setCount(result.vote_count);
      onChange?.(result.voted, result.vote_count);
    } catch {
      // Revert on failure
      setVoted(voted);
      setCount(count);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      title={voted ? "Remove vote" : "Vote"}
      className={`
        flex flex-col items-center justify-center gap-0.5
        rounded-lg border px-3 py-2 min-w-[52px]
        font-semibold text-sm transition-all duration-150
        disabled:cursor-not-allowed
        ${
          voted
            ? "border-green-500 bg-green-500/15 text-green-400 hover:bg-green-500/25"
            : "border-green-900 bg-transparent text-gray-400 hover:border-green-700 hover:text-green-400"
        }
      `}
    >
      <span
        className={`text-xs leading-none transition-transform duration-150 ${
          voted ? "text-green-400" : "text-gray-500"
        } ${loading ? "opacity-50" : ""}`}
      >
        ▲
      </span>
      <span className="leading-none tabular-nums">{count}</span>
    </button>
  );
}
