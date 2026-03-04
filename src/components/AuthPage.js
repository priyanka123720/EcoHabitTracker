import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AuthSlider.css";

const getLocalDateKey = (dateValue = new Date()) => {
  const date = new Date(dateValue);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const getPreviousDateKey = (dateValue = new Date()) => {
  const date = new Date(dateValue);
  date.setDate(date.getDate() - 1);
  return getLocalDateKey(date);
};

function AuthPage() {
  const [active, setActive] = useState(false);
  const navigate = useNavigate();

  // ===== LOGIN STATES =====
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // ===== REGISTER STATES =====
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ===== LOGIN FUNCTION =====
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/users/login",
        {
          email: loginEmail,
          password: loginPassword,
        }
      );

      const loggedInUser = res.data;
      const todayKey = getLocalDateKey();
      const yesterdayKey = getPreviousDateKey();
      const lastLoginKey = loggedInUser.lastLoginDate
        ? getLocalDateKey(loggedInUser.lastLoginDate)
        : null;

      let updatedStreak = loggedInUser.streak || 0;
      if (!lastLoginKey) {
        updatedStreak = 1;
      } else if (lastLoginKey === todayKey) {
        updatedStreak = loggedInUser.streak || 1;
      } else if (lastLoginKey === yesterdayKey) {
        updatedStreak = (loggedInUser.streak || 0) + 1;
      } else {
        updatedStreak = 1;
      }

      const shouldSyncLoginStreak =
        updatedStreak !== (loggedInUser.streak || 0) || lastLoginKey !== todayKey;

      if (shouldSyncLoginStreak && loggedInUser._id) {
        const updateRes = await axios.put(
          `http://localhost:5000/api/users/${loggedInUser._id}`,
          {
            streak: updatedStreak,
            lastLoginDate: new Date().toISOString()
          }
        );
        localStorage.setItem("user", JSON.stringify(updateRes.data));
      } else {
        localStorage.setItem("user", JSON.stringify(loggedInUser));
      }

      window.dispatchEvent(new Event("localStorageUpdated"));
      navigate("/dashboard");

    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  // ===== REGISTER FUNCTION =====
  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/users/register",
        {
          name,
          email,
          password,
        }
      );

      alert("Registration successful!");
      setActive(false);

      setName("");
      setEmail("");
      setPassword("");

    } catch (error) {
      alert(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-wrapper">

      <div className="app-title">
        <h1>
          <span className="eco">Eco Friendly Habit Tracker</span> 
        </h1>
        <p>Track habits. Save the planet. Build a greener future.</p>
      </div>

      <div className={`container ${active ? "active" : ""}`}>

        {/* LOGIN */}
        <div className="form-container login">
          <form onSubmit={handleLogin}>
            <h2>EcoTrack Login</h2>

            <input
              type="email"
              placeholder="Email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />

            <button type="submit">Login</button>
          </form>
        </div>

        {/* REGISTER */}
        <div className="form-container register">
          <form onSubmit={handleRegister}>
            <h2>Create Account</h2>

            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit">Register</button>
          </form>
        </div>

        {/* TOGGLE */}
        <div className="toggle-panel">
          <div className="toggle-content">
            {active ? (
              <>
                <h2>Welcome Back!</h2>
                <p>Already have an account?</p>
                <button type="button" onClick={() => setActive(false)}>
                  Login
                </button>
              </>
            ) : (
              <>
                <h2>Hello, Friend!</h2>
                <p>Don't have an account?</p>
                <button type="button" onClick={() => setActive(true)}>
                  Register
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default AuthPage;
