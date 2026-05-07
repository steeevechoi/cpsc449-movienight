import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import axios from "axios";
import GroupLink from "./GroupLink";

interface Group {
    id: number;
    name: string;
    code: string;
    created_at: string;
    member_count: number;
}

interface Props {
    newGroup?: Group | null;
}

export default function GroupList({ newGroup }: Props) {
    const { user } = useUser();
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user) return;
        axios
            .get<Group[]>("/api/groups", { params: { user_id: user.id } })
            .then((res) => setGroups(res.data))
            .catch(() => setError("Failed to load groups."))
            .finally(() => setLoading(false));
    }, [user]);

    useEffect(() => {
        if (!newGroup) return;
        setGroups((prev) => {
            const alreadyExists = prev.some((g) => g.id === newGroup.id);
            return alreadyExists ? prev : [newGroup, ...prev];
        });
    }, [newGroup]);

    // Instantly remove the group from the list when user leaves
    const handleLeave = (id: number) => {
        setGroups((prev) => prev.filter((g) => g.id !== id));
    };

    if (loading) return <p className="text-gray-500 animate-pulse">Loading groups...</p>;
    if (error) return <p className="text-red-400">{error}</p>;
    if (groups.length === 0) {
        return (
            <p className="text-gray-500">
                You're not in any groups yet. Create one or join with an invite code!
            </p>
        );
    }

    return (
        <div className="divide-y divide-green-900/50">
            {groups.map((group) => (
                <GroupLink
                    key={group.id}
                    id={group.id}
                    name={group.name}
                    user_count={group.member_count}
                    date={group.created_at}
                    onLeave={handleLeave}
                />
            ))}
        </div>
    );
}
