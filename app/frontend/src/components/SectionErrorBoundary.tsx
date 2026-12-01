import { Component, type ReactNode } from "react";
import { T } from "src/locale";

interface Props {
	children: ReactNode;
}
interface State {
	hasError: boolean;
	message?: string;
}

/**
 * The Dashboard's seatbelt: one section's render crash must NEVER blank
 * the whole home page. The metrics section merged into the Dashboard
 * (once a standalone /metrics page) carries charts and third-party
 * rendering — the likeliest crash surface on the page. A crash here
 * degrades to this card; everything else keeps working.
 */
export class SectionErrorBoundary extends Component<Props, State> {
	state: State = { hasError: false };

	static getDerivedStateFromError(err: unknown): State {
		return {
			hasError: true,
			message: err instanceof Error ? err.message : String(err),
		};
	}

	// biome-ignore lint/suspicious/noConsoleLog: last-resort diagnostics
	componentDidCatch(err: unknown) {
		// eslint-disable-next-line no-console
		console.error("Dashboard section crashed:", err);
	}

	render() {
		if (this.state.hasError) {
			return (
				<div className="card mt-4">
					<div className="card-status-top bg-orange" />
					<div className="card-body">
						<h3 className="card-title">
							<T id="dashboard.section-error.title" />
						</h3>
						<div className="text-secondary">
							<T id="dashboard.section-error.hint" tData={{ message: this.state.message || "" }} />
						</div>
					</div>
				</div>
			);
		}
		return this.props.children;
	}
}
