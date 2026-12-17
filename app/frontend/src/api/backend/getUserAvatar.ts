import * as api from "./base";

export async function getUserAvatar(id: number): Promise<Blob> {
	return await api.getBlob({ url: `/users/${id}/avatar` });
}
