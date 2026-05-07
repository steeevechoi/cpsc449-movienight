// src/components/CreateGroup.tsx
//
// Drop-in replacement for your existing CreateGroup component.
// Matches the "Create a Group" section visible in your screenshot.
//
// Usage:
//   <CreateGroup onSuccess={(newGroup) => setGroups(prev => [newGroup, ...prev])} />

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

export default function CreateGroup({ onSuccess }: Props) {
  const { user } = useUser();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [justCreated, setJustCreated] = useState<Group | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Group name is required."); return; }
    if (!user) return;

    setLoading(true);
    setError("");
    try {
      const res = await axios.post<Group>("/api/groups/create", {
        name: name.trim(),
        user_id: user.id,
      });
      setJustCreated(res.data);
      setName("");
      onSuccess?.(res.data);
    } catch {
      setError("Failed to create group. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => { setName(e.target.value); setError(""); setJustCreated(null); }}
          placeholder="Enter a name for your group"
          className="
            flex-1 rounded-lg border border-green-900 bg-[#0d1a0d]
            px-4 py-3 text-white placeholder-gray-600 text-sm
            focus:border-green-500 focus:outline-none transition-colors duration-150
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
          {loading ? "..." : "Create"}
        </button>
      </form>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {/* Success flash — shows the invite code */}
      {justCreated && (
        <div className="flex items-center justify-between rounded-lg border border-green-700 bg-green-500/10 px-4 py-3">
          <span className="text-sm text-green-300">
            ✓ <strong>{justCreated.name}</strong> created!
          </span>
          <span className="font-mono text-xs bg-green-900/50 border border-green-700 rounded px-2 py-1 text-green-400 tracking-widest">
            {justCreated.code}
          </span>
        </div>
      )}
    </div>
  );
}
