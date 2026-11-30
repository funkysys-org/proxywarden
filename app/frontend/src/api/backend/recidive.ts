import * as api from "./base";
import type { RecidiveBlocks, RecidiveWhitelist } from "./models";

export async function getRecidiveBlocks(): Promise<RecidiveBlocks> {
	return await api.get({
		url: "/recidive-blocks",
	});
}

export async function checkRecidiveBlocks(): Promise<{ ran: boolean; active?: number; blocked?: string[]; released?: string[]; reason?: string }> {
	return await api.post({
		url: "/recidive-blocks/check",
	});
}

export async function banRecidive(ip: string, hours?: number): Promise<{ banned: boolean; ip: string }> {
	return await api.post({
		url: "/recidive-blocks",
		data: { ip, hours },
	});
}

export async function unbanRecidive(ip: string): Promise<{ unbanned: boolean; ip: string }> {
	return await api.del({
		url: `/recidive-blocks/${encodeURIComponent(ip)}`,
	});
}

export async function getRecidiveWhitelist(): Promise<RecidiveWhitelist> {
	return await api.get({
		url: "/recidive-whitelist",
	});
}

export async function updateRecidiveWhitelist(list: string[]): Promise<RecidiveWhitelist> {
	return await api.put({
		url: "/recidive-whitelist",
		data: { list },
	});
}
