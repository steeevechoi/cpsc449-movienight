import { useState } from "react";
import CreateGroup from "../components/CreateGroup";
import JoinGroup from "../components/JoinGroup";
import GroupList from "../components/GroupList";

interface Group {
    id: number;
    name: string;
    code: string;
    created_at: string;
    member_count: number;
}

export default function Home() {
    const [newGroup, setNewGroup] = useState<Group | null>(null);

    return (
        <div className="grid grid-flow-row grid-row-2 gap-12">
            <div className="flex flex-col gap-5">
                <div className="text-5xl text-[var(--primary-color)] font-extrabold pl-8">
                    <h1>Your Groups</h1>
                </div>
                <div className="border border-[var(--primary-color)] rounded-[10px] p-8">
                    {/* newGroup causes GroupList to instantly prepend newly created/joined groups */}
                    <GroupList newGroup={newGroup} />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-24 pt-8">
                <div className="flex flex-col gap-5">
                    <div className="text-5xl text-[var(--primary-color)] font-extrabold pl-4">
                        <h1>Create a Group</h1>
                    </div>
                    <CreateGroup onSuccess={(g) => setNewGroup(g)} />
                </div>
                <div className="flex flex-col gap-5">
                    <div className="text-5xl text-[var(--primary-color)] font-extrabold pl-4">
                        <h1>Join a Group</h1>
                    </div>
                    <JoinGroup onSuccess={(g) => setNewGroup(g)} />
                </div>
            </div>
        </div>
    );
}
