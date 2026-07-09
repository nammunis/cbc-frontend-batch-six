import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import HomePage from "./pages/homePage";
import LoginPage from "./pages/loginPage";
import RegisterPage from "./pages/registerPage";
import AdminPage from "./pages/adminPage";
import TestPage from "./pages/testPage";
import { Toaster } from "react-hot-toast";
import ClientWebPage from "./pages/client/clientPage";
import { GoogleOAuthProvider } from "@react-oauth/google";
import ForgetPasswordPage from "./pages/client/forgetPassword";
import ProfilePage from "./pages/client/profilePage";
import Layout from "./components/layout";

const clientId =
	"1086978250852-q498jik4ukaq8q6m66ar26dgt6chjv24.apps.googleusercontent.com";

function App() {
	return (
		<BrowserRouter>
			<GoogleOAuthProvider clientId={clientId}>
				<Toaster position="top-right" />
				<Routes path="/">
					<Route path="/login" element={<LoginPage />} />
					<Route path="/test" element={<TestPage />} />
					<Route path="/register" element={<RegisterPage />} />
					<Route
						path="/profile"
						element={
							<Layout>
								<ProfilePage />
							</Layout>
						}
					/>
					<Route path="/admin/*" element={<AdminPage />} />
					<Route
						path="/forget"
						element={
							<Layout>
								<ForgetPasswordPage />
							</Layout>
						}
					/>
					<Route
						path="/*"
						element={
							<Layout>
								<ClientWebPage />
							</Layout>
						}
					/>
				</Routes>
			</GoogleOAuthProvider>
		</BrowserRouter>
	);
}

export default App;
