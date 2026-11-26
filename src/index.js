import React, {StrictMode} from "react";
import {createRoot} from 'react-dom/client';
import App from './screen/App'

// apply the saved theme before first paint to avoid a flash
document.documentElement.setAttribute("data-theme", localStorage.getItem("theme") || "dark");

// 👇️ make sure to use the correct root element ID
// from your public/index.html file
const rootElement = document.getElementById("root");
const root = createRoot(rootElement);

root.render(
	<StrictMode>
		<App />
	</StrictMode>
);
