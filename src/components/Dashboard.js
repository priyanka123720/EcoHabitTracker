import { useNavigate } from "react-router-dom";
import React, { useCallback, useMemo, useState, useEffect } from "react";
import "./Dashboard.css"; 
import axios from "axios";

function Dashboard() {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [reminderOn, setReminderOn] = useState(false);
  const [message, setMessage] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const [leaderboardUsers, setLeaderboardUsers] = useState([]);

  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const normalizeHabits = (habitList = []) =>
    habitList.map((habit, index) => ({
      ...habit,
      id: habit.id || habit._id || `${Date.now()}-${index}`,
      completed: Boolean(habit.completed)
    }));

  const [points, setPoints] = useState(user?.points || 0);
  const [habits, setHabits] = useState(normalizeHabits(user?.habits || []));
  const userId = user?._id;

  const fetchLeaderboardUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users");
      setLeaderboardUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Unable to load leaderboard users", err);
      setLeaderboardUsers([]);
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      navigate("/");
      return;
    }

    const loadLatestUser = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/users/${userId}`);
        const latestUser = res.data;
        setUser(latestUser);
        setPoints(latestUser.points || 0);
        setHabits(normalizeHabits(latestUser.habits || []));
        localStorage.setItem("user", JSON.stringify(latestUser));
        window.dispatchEvent(new Event("localStorageUpdated"));
        await fetchLeaderboardUsers();
      } catch (err) {
        console.error("Unable to load latest user data", err);
      } finally {
        setIsHydrated(true);
      }
    };

    loadLatestUser();
  }, [navigate, userId, fetchLeaderboardUsers]);

  useEffect(() => {
    if (!userId || !isHydrated) return;

    const persistUserData = async () => {
      try {
        const res = await axios.put(`http://localhost:5000/api/users/${userId}`, {
          points,
          habits: habits.map(({ title, completed }) => ({ title, completed })),
          streak: user?.streak || 0
        });

        setUser(res.data);
        localStorage.setItem("user", JSON.stringify(res.data));
        window.dispatchEvent(new Event("localStorageUpdated"));
        await fetchLeaderboardUsers();
      } catch (err) {
        console.error("Unable to sync user to server", err);
      }
    };

    persistUserData();
  }, [points, habits, userId, isHydrated, user?.streak, fetchLeaderboardUsers]);


  

  /* ================= DEFAULT ECO HABITS (20) ================= */

  const ecoSuggestions = [
    "Turn off lights when not in use",
    "Use bicycle instead of car",
    "Save water while brushing",
    "Avoid single-use plastic",
    "Plant a tree",
    "Carry reusable shopping bag",
    "Use public transport",
    "Reduce food waste",
    "Switch off electrical appliances completely",
    "Use LED bulbs",
    "Take shorter showers",
    "Recycle paper and plastic",
    "Compost kitchen waste",
    "Use refillable water bottle",
    "Unplug chargers when not in use",
    "Use cloth instead of paper napkins",
    "Air dry clothes instead of dryer",
    "Buy local organic products",
    "Donate old clothes",
    "Use solar-powered devices"
  ];

  /* ================= CO2 CALCULATION ================= */

  const co2Saved = (points * 0.02).toFixed(2);

  /* ================= REMINDER ================= */

  useEffect(() => {
    let interval;
    if (reminderOn) {
      interval = setInterval(() => {
        alert("🌿 Reminder: Complete your eco habit today!");
      }, 30000);
    }
    return () => clearInterval(interval);
  }, [reminderOn]);

  /* ================= FILTER SUGGESTIONS ================= */

  const filteredSuggestions = ecoSuggestions.filter(habit =>
    habit.toLowerCase().includes(input.toLowerCase())
  );

  /* ================= ADD HABIT ================= */

  const addHabit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const exactMatch = ecoSuggestions.find(
      habit => habit.toLowerCase() === input.toLowerCase()
    );

    if (!exactMatch) {
      setMessage("⚠ This is not a recognized eco-friendly habit.");
      return;
    }

    if (habits.some(h => h.title === exactMatch)) {
      setMessage("✔ Habit already added.");
      return;
    }

    const newHabit = {
      id: Date.now(),
      title: exactMatch,
      completed: false
    };

    setHabits([...habits, newHabit]);
    setInput("");
    setMessage("🌿 Eco habit added successfully!");
  };

  /* ============z===== COMPLETE ================= */

  const toggleComplete = (id) => {
    const updated = habits.map(h =>
      h.id === id ? { ...h, completed: !h.completed } : h
    );

    setHabits(updated);

    const clicked = habits.find(h => h.id === id);
    if (clicked && !clicked.completed) {
      setPoints(points + 10);
    }
  };

  /* ================= DELETE ================= */

  const deleteHabit = (id) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const completedCount = habits.filter(h => h.completed).length;
  const progress =
    habits.length === 0 ? 0 : (completedCount / habits.length) * 100;

  const leaderboardEntries = useMemo(() => {
    const entries = leaderboardUsers.map((leader) => ({
      id: leader._id || leader.email || leader.name,
      name: leader.name || "User",
      score: Number(leader.points) || 0,
      isCurrentUser:
        (user?._id && leader._id === user._id) ||
        (user?.email && leader.email === user.email)
    }));

    const hasCurrentUser = entries.some((entry) => entry.isCurrentUser);

    if (user && !hasCurrentUser) {
      entries.push({
        id: user._id || user.email || "current-user",
        name: user.name || "You",
        score: Number(points) || 0,
        isCurrentUser: true
      });
    }

    return entries
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.name.localeCompare(b.name);
      })
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
  }, [leaderboardUsers, user, points]);

  const visibleLeaderboardEntries = leaderboardEntries.slice(0, 6);

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>EcoTrack</h2>
        <ul>
          <li>Dashboard</li>
          <li onClick={() => navigate("/profile")}>Profile</li>
         
          <li onClick={() => navigate("/community")}>Community</li>
<li onClick={() => navigate("/analytics")}>Analytics</li>
 <li onClick={() => navigate("/")}>Logout</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="main">

      <div className="dashboard-header">
  <button
    className="back-btn"
    onClick={() => navigate("/")}
  >
     Back
  </button>

  <h1>Dashboard Overview</h1>
</div>

        {/* STATS */}
        <div className="cards">

  <div className="card">
    <h2>{points}</h2>
    <p>Green Points</p>
  </div>

  <div className="card">
    <h2>{co2Saved} kg</h2>
    <p>CO₂ Saved</p>
  </div>

  <div className="card">
    <h2>{completedCount}</h2>
    <p>Completed</p>
  </div>

  <div className="card">
    <h2>{progress.toFixed(0)}%</h2>
    <p>Progress</p>
  </div>

</div>

        {/* PROGRESS BAR */}
        <div className="progress-container">
          <div
            className="progress-bar"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {/* REMINDER */}
        <div className="reminder-card">
          <h3>Daily Reminder</h3>
          <p>Enable daily eco habit reminder</p>
          <button
            className={reminderOn ? "reminder-on" : "reminder-off"}
            onClick={() => setReminderOn(!reminderOn)}
          >
            {reminderOn ? "Reminder ON" : "Reminder OFF"}
          </button>
        </div>

        {/* ADD HABIT WITH SMART SUGGESTION */}
        <div className="form-card">
          <h3>Add Eco Habit</h3>

          <form onSubmit={addHabit}>
            <input
              type="text"
              placeholder="Type eco habit..."
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setMessage("");
              }}
            />
            <button type="submit">Add Habit</button>
          </form>

          {/* Suggestion Dropdown */}
          {input && filteredSuggestions.length > 0 && (
            <div className="suggestion-box">
              {filteredSuggestions.map((habit, index) => (
                <div
                  key={index}
                  className="suggestion-item"
                  onClick={() => setInput(habit)}
                >
                  {habit}
                </div>
              ))}
            </div>
          )}

          {/* No Match */}
          {input && filteredSuggestions.length === 0 && (
            <p className="no-match">
              ❌ No eco-friendly habit found.
            </p>
          )}

          {/* Feedback */}
          {message && (
            <p className="feedback-message">
              {message}
            </p>
          )}
        </div>

        {/* HABIT LIST */}
        <div className="habit-list">
          {habits.map(habit => (
            <div key={habit.id} className="habit-card">
              <span className={habit.completed ? "done" : ""}>
                {habit.title}
              </span>

              <div className="habit-actions">
                <button onClick={() => toggleComplete(habit.id)}>
                  {habit.completed ? "Undo" : "Complete"}
                </button>
                <button
                  className="delete-btn"
                  onClick={() => deleteHabit(habit.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* LEADERBOARD */}
        {/* LEADERBOARD */}
<div className="leaderboard">
  <h3>🏆 Eco Leaderboard</h3>

  <div className="leaderboard-list">
    {visibleLeaderboardEntries.map((entry) => (
      <div
        key={entry.id}
        className={`leaderboard-item ${
          entry.rank === 1
            ? "gold"
            : entry.rank === 2
            ? "silver"
            : entry.rank === 3
            ? "bronze"
            : ""
        }`}
      >
        <span className="rank">#{entry.rank}</span>
        <span className="name">
          {entry.name}
          {entry.isCurrentUser ? " (You)" : ""}
        </span>
        <span className="score">{entry.score} pts</span>
      </div>
    ))}
  </div>
</div>
      </div>
    </div>
  );
}

export default Dashboard;

