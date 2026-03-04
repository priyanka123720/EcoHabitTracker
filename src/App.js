import { Routes, Route } from "react-router-dom";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import Profile from "./components/Profile";
import Community from "./components/Community";
import Analytics from "./components/Analytics";

function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/community" element={<Community />} />
      <Route path="/analytics" element={<Analytics />} />
    </Routes>
  );
}

export default App;