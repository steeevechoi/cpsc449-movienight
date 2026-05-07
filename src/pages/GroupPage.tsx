import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import axios from "axios";
import NominationsList from "../components/NominationsList";

interface Group {
    id: number;
    name: string;
    code: string;
    created_at: string;
    member_count: number;
}

export default function GroupPage() {
    const { id } = useParams<{ id: string }>();
    const { user } = useUser();

    const [group, setGroup] = useState<Group | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [codeCopied, setCodeCopied] = useState(false);

    useEffect(() => {
        if (!user || !id) return;

        axios
            .get<Group[]>("/api/groups", { params: { user_id: user.id } })
            .then((res) => {
                const found = res.data.find((g) => g.id === Number(id));
                if (!found) {
                    setError("Group not found.");
                } else {
                    setGroup(found);
                }
            })
            .catch(() => setError("Failed to load group."))
            .finally(() => setLoading(false));
    }, [user, id]);

    const handleCopyCode = () => {
        if (!group) return;
        navigator.clipboard.writeText(group.code);
        setCodeCopied(true);
        setTimeout(() => setCodeCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <p className="text-gray-500 animate-pulse">Loading...</p>
            </div>
        );
    }

    if (error || !group) {
        return (
            <div className="flex items-center justify-center py-20">
                <p className="text-red-400">{error || "Group not found."}</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 px-4 pt-6 pb-12">

            {/* Group header */}
            <div>
                <h1 className="text-2xl font-extrabold text-[var(--name-color)]">
                    {group.name}
                </h1>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <button
                        onClick={handleCopyCode}
                        title="Click to copy invite code"
                        className="font-mono text-xs bg-green-900/40 border border-green-800 rounded px-2 py-0.5 text-green-400 tracking-widest hover:border-green-500 transition-colors"
                    >
                        {codeCopied ? "✓ Copied!" : group.code}
                    </button>
                    <span className="text-xs text-gray-500">
                        👥 {group.member_count} member{group.member_count !== 1 ? "s" : ""}
                    </span>
                    <span className="text-xs text-gray-500">
                        📅 {group.created_at}
                    </span>
                </div>
            </div>

            {/* Nominations — tabs, voting, nominate button all live inside here */}
            <NominationsList groupId={group.id} />

        </div>
    );
}
