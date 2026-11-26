import React, { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

export const THEME_KEY = "theme";

const ThemeToggle = () => {
	const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "dark");

	useEffect(() => {
		document.documentElement.setAttribute("data-theme", theme);
		localStorage.setItem(THEME_KEY, theme);
	}, [theme]);

	const isDark = theme === "dark";

	return (
		<button
			type="button"
			className="theme-toggle"
			onClick={() => setTheme(isDark ? "light" : "dark")}
			aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
			title={isDark ? "Light theme" : "Dark theme"}>
			{isDark ? <FiSun /> : <FiMoon />}
		</button>
	);
};

export default ThemeToggle;
