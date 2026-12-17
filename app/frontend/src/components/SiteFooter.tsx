import { useHealth } from "src/hooks";
import { T } from "src/locale";

export function SiteFooter() {
	const health = useHealth();

	const getVersion = () => {
		if (!health.data) {
			return "";
		}
		const v = health.data.version;
		return `v${v.major}.${v.minor}.${v.revision}`;
	};

	return (
		<footer className="footer d-print-none py-3">
			<div className="container-xl">
				<div className="row text-center align-items-center flex-row-reverse">
					<div className="col-12 col-lg-auto mt-3 mt-lg-0">
						<ul className="list-inline list-inline-dots mb-0">
							<li className="list-inline-item">
								<T id="footer.copyright" tData={{ year: String(new Date().getFullYear()) }} />
							</li>
							<li className="list-inline-item">
								<a href="https://github.com/funkysys-org/proxywarden" rel="noreferrer" target="_blank" className="link-secondary">
									GitHub
								</a>
							</li>
							<li className="list-inline-item">{getVersion()}</li>
						</ul>
					</div>
				</div>
			</div>
		</footer>
	);
}
