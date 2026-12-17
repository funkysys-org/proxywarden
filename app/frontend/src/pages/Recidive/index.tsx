import { IconBan, IconPlayerPlay, IconPlus, IconSettings, IconX } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
	banRecidive,
	checkRecidiveBlocks,
	getRecidiveBlocks,
	getRecidiveWhitelist,
	unbanRecidive,
	updateRecidiveWhitelist,
	updateSetting,
} from "src/api/backend";
import { Button } from "src/components";
import { useSetting } from "src/hooks";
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

	// Detector config (setting "recidive-protection"): seeded disabled and
	// no other UI edits it — this card is the arming switch + thresholds.
	const { data: detectorSetting } = useSetting("recidive-protection");
	const [detEnabled, setDetEnabled] = useState(false);
	const [detWindow, setDetWindow] = useState(10);
	const [detThreshold, setDetThreshold] = useState(20);
	const [detTtl1, setDetTtl1] = useState(1);
	const [detTtl2, setDetTtl2] = useState(6);
	const [detTtl3, setDetTtl3] = useState(24);

	useEffect(() => {
		if (!detectorSetting?.value) return;
		try {
			const c = JSON.parse(detectorSetting.value);
			setDetEnabled(!!c.enabled);
			setDetWindow(Number(c.window_min) || 10);
			setDetThreshold(Number(c.threshold) || 20);
			setDetTtl1(Number(c.ttl1_h) || 1);
			setDetTtl2(Number(c.ttl2_h) || 6);
			setDetTtl3(Number(c.ttl3_h) || 24);
		} catch {
			// row not JSON yet — keep the defaults
		}
	}, [detectorSetting]);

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

	const saveDetectorMut = useMutation({
		mutationFn: (payload: { id: string; value: string; meta: Record<string, any> }) =>
			updateSetting(payload),
		onSuccess: () => {
			showObjectSuccess("setting", "saved");
			queryClient.invalidateQueries({ queryKey: ["setting", "recidive-protection"] });
		},
	});

	const wlList = (whitelist as string[]) || [];

	return (
		<div>
			<h2>
				<T id="recidive.title" />
			</h2>

			<div className="card mb-4">
				<div className="card-header">
					<h3 className="card-title">
						<IconSettings size={18} className="me-2" />
						<T id="recidive.detector.title" />
					</h3>
					<div className="card-subtitle text-secondary">
						<T id="recidive.detector.hint" />
					</div>
				</div>
				<div className="card-body">
					<div className="row align-items-center mb-2">
						<span className="col">
							<T id="recidive.detector.enabled" />
						</span>
						<span className="col-auto">
							<label className="form-check form-check-single form-switch mb-0">
								<input
									id="recidive-detector-enabled"
									type="checkbox"
									className="form-check-input"
									checked={detEnabled}
									onChange={(e) => setDetEnabled(e.target.checked)}
								/>
							</label>
						</span>
					</div>
					<div className="row g-2">
						<div className="col">
							<label className="form-label" htmlFor="recidive-detector-window">
								<T id="recidive.detector.window" />
							</label>
							<input
								id="recidive-detector-window"
								type="number"
								min={1}
								max={1440}
								className="form-control"
								value={detWindow}
								onChange={(e) => setDetWindow(Number(e.target.value) || 1)}
							/>
						</div>
						<div className="col">
							<label className="form-label" htmlFor="recidive-detector-threshold">
								<T id="recidive.detector.threshold" />
							</label>
							<input
								id="recidive-detector-threshold"
								type="number"
								min={1}
								max={1000}
								className="form-control"
								value={detThreshold}
								onChange={(e) => setDetThreshold(Number(e.target.value) || 1)}
							/>
						</div>
						<div className="col">
							<label className="form-label" htmlFor="recidive-detector-ttl1">
								<T id="recidive.detector.ttl1" />
							</label>
							<input
								id="recidive-detector-ttl1"
								type="number"
								min={1}
								max={720}
								className="form-control"
								value={detTtl1}
								onChange={(e) => setDetTtl1(Number(e.target.value) || 1)}
							/>
						</div>
						<div className="col">
							<label className="form-label" htmlFor="recidive-detector-ttl2">
								<T id="recidive.detector.ttl2" />
							</label>
							<input
								id="recidive-detector-ttl2"
								type="number"
								min={1}
								max={720}
								className="form-control"
								value={detTtl2}
								onChange={(e) => setDetTtl2(Number(e.target.value) || 1)}
							/>
						</div>
						<div className="col">
							<label className="form-label" htmlFor="recidive-detector-ttl3">
								<T id="recidive.detector.ttl3" />
							</label>
							<input
								id="recidive-detector-ttl3"
								type="number"
								min={1}
								max={720}
								className="form-control"
								value={detTtl3}
								onChange={(e) => setDetTtl3(Number(e.target.value) || 1)}
							/>
						</div>
					</div>
				</div>
				<div className="card-footer text-end">
					<Button
						type="button"
						actionType="primary"
						className="bg-primary"
						isLoading={saveDetectorMut.isPending}
						onClick={() =>
							saveDetectorMut.mutate({
								id: "recidive-protection",
								value: JSON.stringify({
									enabled: detEnabled,
									window_min: Math.max(1, detWindow),
									threshold: Math.max(1, detThreshold),
									ttl1_h: Math.max(1, detTtl1),
									ttl2_h: Math.max(1, detTtl2),
									ttl3_h: Math.max(1, detTtl3),
								}),
								meta: { enabled: detEnabled },
							})
						}
					>
						<T id="save" />
					</Button>
				</div>
			</div>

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
