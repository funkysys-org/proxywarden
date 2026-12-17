import { UserAvatar } from "src/components";

interface OwnerLike {
	id?: number;
	nickname?: string;
	name?: string;
	email?: string;
	avatar?: string;
}

interface Props {
	owner?: OwnerLike | null;
}
export function UserFormatter({ owner }: Props) {
	if (!owner) {
		return null;
	}
	return (
		<div className="d-flex py-1 align-items-center" title={owner.name}>
			<UserAvatar user={owner} className="avatar-2 me-2" />
		</div>
	);
}
