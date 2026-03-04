import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import "./Auth.css";

function Register() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    console.log("Register clicked");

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

      // Clear form
      setName("");
      setEmail("");
      setPassword("");

      // Go to login page
      navigate("/");

    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message || 
        "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="auth-wrapper">

      <motion.div
        className="auth-container"
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ duration: 0.4 }}
      >

        <h2>Create Account</h2>

        <form onSubmit={handleRegister}>

          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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

          <button type="submit">Register</button>

        </form>

        <p>
          Already have an account? <Link to="/">Login</Link>
        </p>

      </motion.div>

    </div>
  );
}

export default Register;