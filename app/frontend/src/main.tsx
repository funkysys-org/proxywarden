import React from "react";
import ReactDOM from "react-dom/client";
import App from "src/App.tsx";
import { getLocale, isRTLLocale } from "src/locale";

import "@tabler/core/dist/js/tabler.min.js";
import "./App.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";

const renderApp = () => {
	ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
		<React.StrictMode>
			<App />
		</React.StrictMode>,
	);
};

const tablerStyles = isRTLLocale(getLocale())
	? import("@tabler/core/dist/css/tabler.rtl.min.css")
	: import("@tabler/core/dist/css/tabler.min.css");

void tablerStyles.then(renderApp);
