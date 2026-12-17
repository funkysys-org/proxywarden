import type { ReactNode } from "react";
import { T } from "src/locale";
import styles from "./Loading.module.css";

interface Props {
	label?: string | ReactNode;
	noLogo?: boolean;
}
export function Loading({ label, noLogo }: Props) {
	if (noLogo) {
		return (
			<div className="empty text-center">
				<div className="text-secondary mb-3">{label || <T id="loading" />}</div>
				<div className="progress progress-sm">
					<div className="progress-bar progress-bar-indeterminate" />
				</div>
			</div>
		);
	}
	// Splash: just the mark, bouncing like a ball — Grafana-style loading screen.
	return (
		<div className={`empty text-center ${styles.splash}`} role="status" aria-live="polite">
			<img className={styles.logo} src="/images/logo-no-text.svg" alt="" aria-hidden="true" />
			<span className="visually-hidden">{label || <T id="loading" />}</span>
		</div>
	);
}
