import React, { useCallback, useState } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import "../styles/App.css";
import Loader from "../components/Loader";
import HomePage from "../pages/HomePage";

function App() {
	const [loading, setLoading] = useState(true);
	const finishLoading = useCallback(() => setLoading(false), []);

	if (loading) {
		return <Loader onComplete={finishLoading} />;
	}

	return (
		<div className="App">
			<Router>
				<HomePage />
			</Router>
		</div>
	);
}

export default App;
