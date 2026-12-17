import * as api from "./base";
import type { User } from "./models";

export async function deleteUserAvatar(id: number): Promise<User> {
	return await api.del({ url: `/users/${id}/avatar` });
}
