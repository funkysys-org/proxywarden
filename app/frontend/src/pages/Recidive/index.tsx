import { IconBan, IconPlayerPlay, IconPlus, IconX } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
	banRecidive,
	checkRecidiveBlocks,
	getRecidiveBlocks,
	getRecidiveWhitelist,
	unbanRecidive,
	updateRecidiveWhitelist,
} from "src/api/backend";
import { Button } from "src/components";
import { T, intl } from "src/locale";
import { showObjectSuccess } from "src/notifications";

const fmtTime = (ms: number) => {
	if (ms <= 0) return intl.formatMessage({ id: "recidive.expired" });
	const h = Math.floor(ms / 3600000);
	const m = Math.floor((ms % 3600000) / 60000);
	return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const fmtDate = (ts: number) => new Date(ts).toLocaleString();

const Recidive = () => {
	const queryClient = useQueryClient();
	const { data: blocks, isFetching } = useQuery({
		queryKey: ["recidive-blocks"],
		queryFn: getRecidiveBlocks,
		refetchInterval: 30_000,
	});
	const { data: whitelist } = useQuery({
		queryKey: ["recidive-whitelist"],
		queryFn: getRecidiveWhitelist,
	});

	const [newIp, setNewIp] = useState("");
	const [newHours, setNewHours] = useState(24);
	const [wlEntry, setWlEntry] = useState("");

	const invalidate = () => {
		queryClient.invalidateQueries({ queryKey: ["recidive-blocks"] });
		queryClient.invalidateQueries({ queryKey: ["recidive-whitelist"] });
	};

	const unbanMut = useMutation({
		mutationFn: unbanRecidive,
		onSuccess: (res) => {
			showObjectSuccess("recidive.block", res.unbanned ? "unbanned" : "saved");
			invalidate();
		},
	});
	const banMut = useMutation({
		mutationFn: () => banRecidive(newIp.trim(), newHours),
		onSuccess: () => {
			showObjectSuccess("recidive.block", "saved");
			setNewIp("");
			invalidate();
		},
	});
	const checkMut = useMutation({
		mutationFn: checkRecidiveBlocks,
		onSuccess: () => {
			showObjectSuccess("recidive.check", "saved");
			invalidate();
		},
	});
	const wlMut = useMutation({
		mutationFn: (list: string[]) => updateRecidiveWhitelist(list),
		onSuccess: () => {
			showObjectSuccess("recidive.whitelist", "saved");
			invalidate();
		},
	});

	const wlList = (whitelist as string[]) || [];

	return (
		<div>
			<h2>
				<T id="recidive.title" />
			</h2>

			<div className="card">
				<div className="card-header">
					<h3 className="card-title">
						<IconBan size={18} className="me-2" />
						<T id="recidive.blocks.title" />
					</h3>
					<div className="card-actions">
						<Button
							type="button"
							actionType="secondary"
							isLoading={checkMut.isPending}
							onClick={() => checkMut.mutate()}
						>
							<IconPlayerPlay size={16} className="me-1" />
							<T id="recidive.check.now" />
						</Button>
					</div>
					<div className="card-subtitle text-secondary">
						<T id="recidive.blocks.hint" />{" "}
						{blocks && (
							<span className="ms-2">
								<T id="recidive.blocks.total" data={{ count: blocks.total }} />
								{blocks.byTier.map((t) => (
									<span key={t.tier} className="badge bg-secondary ms-1">
										T{t.tier}: {t.count}
									</span>
								))}
							</span>
						)}
					</div>
				</div>
				<div className="table-responsive">
					<table className={`table card-table table-vh-center ${isFetching ? "loading" : ""}`}>
						<thead>
							<tr>
								<th><T id="recidive.col.ip" /></th>
								<th><T id="recidive.col.tier" /></th>
								<th><T id="recidive.col.strikes" /></th>
								<th><T id="recidive.col.hits" /></th>
								<th><T id="recidive.col.blocked" /></th>
								<th><T id="recidive.col.lastSeen" /></th>
								<th><T id="recidive.col.expires" /></th>
								<th className="w-1" />
							</tr>
						</thead>
						<tbody>
							{blocks?.blocks.length === 0 && (
								<tr>
									<td colSpan={8} className="text-center text-secondary py-4">
										<T id="recidive.blocks.empty" />
									</td>
								</tr>
							)}
							{blocks?.blocks.map((b) => (
								<tr key={b.ip}>
									<td className="font-weight-medium">{b.ip}</td>
									<td>
										<span className={`badge bg-${b.tier === 3 ? "red" : b.tier === 2 ? "orange" : "yellow"}`}>
											T{b.tier}
											{b.manual ? " ⚑" : ""}
										</span>
									</td>
									<td>{b.strikes}</td>
									<td>{b.hits}</td>
									<td>{b.blockedHits}</td>
									<td className="text-secondary">{fmtDate(b.lastSeen)}</td>
									<td>{fmtTime(b.remainingMs)}</td>
									<td>
										<Button
											type="button"
											size="sm"
											actionType="secondary"
											isLoading={unbanMut.isPending && unbanMut.variables === b.ip}
											onClick={() => unbanMut.mutate(b.ip)}
										>
											<T id="recidive.unban" />
										</Button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			<div className="card mt-4">
				<div className="card-header">
					<h3 className="card-title"><T id="recidive.ban.title" /></h3>
					<div className="card-subtitle text-secondary">
						<T id="recidive.ban.hint" />
					</div>
				</div>
				<div className="card-body">
					<div className="row g-2 align-items-end">
						<div className="col">
							<label className="form-label" htmlFor="recidive-ban-ip">
								<T id="recidive.col.ip" />
							</label>
							<input
								id="recidive-ban-ip"
								type="text"
								className="form-control"
								placeholder="203.0.113.10"
								value={newIp}
								onChange={(e) => setNewIp(e.target.value)}
							/>
						</div>
						<div className="col-auto">
							<label className="form-label" htmlFor="recidive-ban-hours">
								<T id="recidive.ban.hours" />
							</label>
							<input
								id="recidive-ban-hours"
								type="number"
								min={1}
								max={720}
								className="form-control"
								style={{ width: 90 }}
								value={newHours}
								onChange={(e) => setNewHours(Number(e.target.value) || 24)}
							/>
						</div>
						<div className="col-auto">
							<Button
								type="button"
								actionType="primary"
								className="bg-pink"
								disabled={!newIp.trim() || banMut.isPending}
								isLoading={banMut.isPending}
								onClick={() => banMut.mutate()}
							>
								<T id="recidive.ban.action" />
							</Button>
						</div>
					</div>
				</div>
			</div>

			<div className="card mt-4">
				<div className="card-header">
					<h3 className="card-title"><T id="recidive.whitelist.title" /></h3>
					<div className="card-subtitle text-secondary">
						<T id="recidive.whitelist.hint" />
					</div>
				</div>
				<div className="card-body">
					<ul className="list-group list-group-flush">
						{wlList.length === 0 && (
							<li className="list-group-item text-secondary"><T id="recidive.whitelist.empty" /></li>
						)}
						{wlList.map((entry) => (
							<li key={entry} className="list-group-item d-flex align-items-center">
								<span className="me-auto">{entry}</span>
								<Button
									type="button"
									size="sm"
									actionType="secondary"
									onClick={() => wlMut.mutate(wlList.filter((e) => e !== entry))}
								>
									<IconX size={14} />
								</Button>
							</li>
						))}
					</ul>
					<div className="row g-2 align-items-end mt-3">
						<div className="col">
							<label className="form-label" htmlFor="recidive-wl-entry">
								<T id="recidive.whitelist.entry" />
							</label>
							<input
								id="recidive-wl-entry"
								type="text"
								className="form-control"
								placeholder="198.51.100.0/24"
								value={wlEntry}
								onChange={(e) => setWlEntry(e.target.value)}
							/>
						</div>
						<div className="col-auto">
							<Button
								type="button"
								actionType="primary"
								className="bg-pink"
								disabled={!wlEntry.trim() || wlMut.isPending}
								isLoading={wlMut.isPending}
								onClick={() => {
									wlMut.mutate([...wlList, wlEntry.trim()]);
									setWlEntry("");
								}}
							>
								<IconPlus size={16} />
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Recidive;
