interface Props {
    label: string;
    isDisabled?: boolean;
    onClick?: () => void;
}

export default function DangerButton({ label, isDisabled, onClick }: Props) {
    return (
        <button
            onClick={onClick}
            disabled={isDisabled}
            className={`rounded-[10px] text-sm font-extrabold p-3 min-w-[75px] ${
                isDisabled
                    ? "text-[var(--light-gray)] animate-pulse"
                    : "bg-red-500 text-[var(--text-color)]"
            }`}
        >
            {label}
        </button>
    );
}
