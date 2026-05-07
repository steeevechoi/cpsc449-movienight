// src/components/JoinGroup.tsx
//
// Drop-in replacement for your existing JoinGroup component.
// Matches the "Join a Group" section visible in your screenshot.
//
// Usage:
//   <JoinGroup onSuccess={(group) => setGroups(prev => [group, ...prev])} />

import { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import axios from "axios";

interface Group {
  id: number;
  name: string;
  code: string;
  created_at: string;
  member_count: number;
}

interface Props {
  onSuccess?: (group: Group) => void;
}

export default function JoinGroup({ onSuccess }: Props) {
  const { user } = useUser();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [justJoined, setJustJoined] = useState<Group | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) { setError("Invite code is required."); return; }
    if (!user) return;

    setLoading(true);
    setError("");
    try {
      const res = await axios.post<Group>("/api/groups/join", {
        code: code.trim().toUpperCase(),
        user_id: user.id,
      });
      setJustJoined(res.data);
      setCode("");
      onSuccess?.(res.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      if (msg === "Already a member of this group") {
        setError("You're already in this group.");
      } else if (msg === "Group not found") {
        setError("No group found with that code.");
      } else {
        setError("Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase().slice(0, 6));
            setError("");
            setJustJoined(null);
          }}
          placeholder="Enter invite code"
          maxLength={6}
          className="
            flex-1 rounded-lg border border-green-900 bg-[#0d1a0d]
            px-4 py-3 text-white placeholder-gray-600 text-sm font-mono tracking-widest
            focus:border-green-500 focus:outline-none transition-colors duration-150
            uppercase
          "
        />
        <button
          type="submit"
          disabled={loading}
          className="
            rounded-lg bg-green-500 px-5 py-3 text-sm font-bold text-black
            hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed
            transition-colors duration-150 whitespace-nowrap
          "
        >
          {loading ? "..." : "Join"}
        </button>
      </form>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {/* Success flash */}
      {justJoined && (
        <div className="rounded-lg border border-green-700 bg-green-500/10 px-4 py-3">
          <span className="text-sm text-green-300">
            ✓ Joined <strong>{justJoined.name}</strong>!{" "}
            <span className="text-gray-400">({justJoined.member_count} members)</span>
          </span>
        </div>
      )}
    </div>
  );
}
