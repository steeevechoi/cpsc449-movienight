import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import axios from "axios";
import OutlinedButton from "./buttons/OutlinedButton";
import FilledButton from "./buttons/FilledButton";
import WarningButton from "./buttons/DangerButton";
import NominateButton from "./NominateButton";

interface Props {
    id: number;
    name: string;
    user_count: number;
    date: string;
    onLeave?: (id: number) => void;
}

export default function GroupLink({ id, name, user_count, date, onLeave }: Props) {
    const navigate = useNavigate();
    const { user } = useUser();
    const [confirming, setConfirming] = useState(false);
    const [leaving, setLeaving] = useState(false);

    const handleConfirmLeave = async () => {
        if (!user) return;
        setLeaving(true);
        try {
            await axios.delete(`/api/groups/${id}/leave`, {
                params: { user_id: user.id },
            });
            onLeave?.(id);
        } catch {
            setConfirming(false);
        } finally {
            setLeaving(false);
        }
    };

    return (
        <div className="grid grid-cols-3 items-center pb-8 pt-8">
            <div className="flex">
                <div className="cl-group-name text-2xl text-[var(--name-color)] font-extrabold">
                    <h1>{name}</h1>
                </div>
            </div>
            <div>
                <div className="text-sm text-[var(--member-color)]">
                    <p>{user_count} members</p>
                </div>
                <div className="text-sm text-[var(--text-color)]">
                    <p>Date: {date}</p>
                </div>
            </div>
            <div className="flex gap-2 items-center">
                <NominateButton groupId={id} />
                <FilledButton label="Open" onClick={() => navigate(`/group/${id}`)} />

                {confirming ? (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 whitespace-nowrap">Sure?</span>
                        <WarningButton
                            label={leaving ? "..." : "Yes"}
                            isDisabled={leaving}
                            onClick={handleConfirmLeave}
                        />
                        <OutlinedButton
                            label="No"
                            onClick={() => setConfirming(false)}
                        />
                    </div>
                ) : (
                    <WarningButton label="Leave Group" onClick={() => setConfirming(true)} />
                )}
            </div>
        </div>
    );
}
