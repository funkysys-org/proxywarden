interface Props {
	children: React.ReactNode;
}
export function SiteContainer({ children }: Props) {
	return (
		<div className="site-container container-xl py-3 min-w-0 overflow-x-auto flex-grow-1 d-flex flex-column">{children}</div>
	);
}
