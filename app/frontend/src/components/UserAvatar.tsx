import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getUserAvatar } from "src/api/backend";
import { avatarColor, avatarInitials } from "src/modules/avatar";

interface AvatarUser {
	id?: number;
	nickname?: string;
	name?: string;
	email?: string;
	avatar?: string;
}

interface Props {
	user?: AvatarUser;
	className?: string;
}

// Deterministic initials circle by default; a custom uploaded image (fetched
// as an authenticated blob) when the user has one. Falls back to initials if
// the fetch ever fails. className carries the Tabler size (avatar-sm, avatar-2...).
export function UserAvatar({ user, className }: Props) {
	const uploaded = user?.avatar === "upload" && !!user?.id;
	const { data: blob } = useQuery({
		queryKey: ["user-avatar", user?.id],
		queryFn: () => getUserAvatar(user?.id as number),
		enabled: uploaded,
		staleTime: Number.POSITIVE_INFINITY,
		retry: false,
	});

	const [src, setSrc] = useState("");
	useEffect(() => {
		if (!blob) {
			setSrc("");
			return;
		}
		const url = URL.createObjectURL(blob);
		setSrc(url);
		return () => URL.revokeObjectURL(url);
	}, [blob]);

	if (uploaded && src !== "") {
		return <span className={`avatar ${className ?? ""}`} style={{ backgroundImage: `url(${src})` }} />;
	}

	const seed = user?.nickname || user?.name || user?.email || "?";
	return (
		<span className={`avatar ${className ?? ""}`} style={{ backgroundColor: avatarColor(seed) }}>
			{avatarInitials(seed)}
		</span>
	);
}
