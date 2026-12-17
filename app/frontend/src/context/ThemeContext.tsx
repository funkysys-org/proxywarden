import type React from "react";
import { createContext, type ReactNode, useContext, useEffect } from "react";

export const Light = "light";
export const Dark = "dark";

// Define theme types
export type Theme = "light" | "dark";

interface ThemeContextType {
	theme: Theme;
	toggleTheme: () => void;
	setTheme: (theme: Theme) => void;
	getTheme: () => Theme;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
	children: ReactNode;
}

// ProxyWarden ships dark-only (the product-site skin). The context shape is
// kept for callers (LocalePicker's getTheme); toggle/set are neutralised.
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
	const theme: Theme = Dark;

	// Pin synchronously pre-paint, as the old provider did in render.
	document.documentElement.setAttribute("data-bs-theme", theme);

	useEffect(() => {
		document.body.dataset.theme = theme;
		document.body.classList.remove(Light);
		document.body.classList.add(theme);
	}, []);

	const toggleTheme = () => {
		// dark-only skin: no-op
	};

	const setTheme = (_newTheme: Theme) => {
		// dark-only skin: no-op
	};

	const getTheme = () => {
		return theme;
	};

	return <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, getTheme }}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextType {
	const context = useContext(ThemeContext);
	if (!context) {
		throw new Error("useTheme must be used within a ThemeProvider");
	}
	return context;
}
