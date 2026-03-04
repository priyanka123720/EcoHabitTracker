import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";   
import "./Auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

 const handleLogin = (e) => {
  e.preventDefault();

  // Save logged user
  localStorage.setItem("userName", email.split("@")[0]);
  localStorage.setItem("userEmail", email);

  navigate("/dashboard");
  console.log("Saving:", email);
};

  return (
    <div className="auth-wrapper">
      
      <motion.div
        className="auth-container"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ duration: 0.4 }}
      >

        <h2>EcoTrack Login</h2>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit">Login</button>
        </form>

        <p>
          New user? <Link to="/register">Register</Link>
        </p>

      </motion.div>

    </div>
  );
}

export default Login;