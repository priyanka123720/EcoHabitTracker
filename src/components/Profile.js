
import React, { useCallback, useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Profile.css";


const DEFAULT_USER = {
  name: "Guest",
  email: "guest@email.com",
  points: 0,
  streak: 0,
  joined: new Date().toLocaleString("default", { month: "long", year: "numeric" }),
  rank: 1,
  avatar: "🌿"
};

function Profile() {
  const navigate = useNavigate();
  // default template for a new user
  const [user, setUser] = useState(DEFAULT_USER);
  const [leaderboardUsers, setLeaderboardUsers] = useState([]);

  const fetchLeaderboardUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users");
      setLeaderboardUsers(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Unable to load leaderboard users", error);
      setLeaderboardUsers([]);
    }
  }, []);

  // load entire user object from localStorage (or initialize it)
  // also listen for storage changes from Dashboard/other components for real-time sync
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        localStorage.setItem("user", JSON.stringify(DEFAULT_USER));
      }
      await fetchLeaderboardUsers();
    };
    
    loadUser();

    // listen for storage changes from other parts of the app (Dashboard updates, etc)
    window.addEventListener("storage", loadUser);
    window.addEventListener("localStorageUpdated", loadUser);
    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("localStorageUpdated", loadUser);
    };
  }, [fetchLeaderboardUsers]);
 

  const [showAvatars, setShowAvatars] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showPasswordBox, setShowPasswordBox] = useState(false);
  const [password, setPassword] = useState("");

  const avatarOptions = ["🌿", "🌱", "🌳", "🌍", "♻️", "🌸"];

  const treesEquivalent = (user.points * 0.01).toFixed(1);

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
        score: Number(user.points) || 0,
        isCurrentUser: true
      });
    }

    return entries
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.name.localeCompare(b.name);
      })
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
  }, [leaderboardUsers, user]);

  const displayRank =
    leaderboardEntries.find((entry) => entry.isCurrentUser)?.rank || 1;

  // achievement flags based on user data
  const achievements = {
    firstHabit: user.points > 0,
    fiftyPoints: user.points >= 50,
    streak5: user.streak >= 5,
    ecoContributor: user.points >= 200
  };

  const getLevel = () => {
    if (user.points < 50) return "🌱 Beginner";
    if (user.points < 150) return "🌿 Green Warrior";
    if (user.points < 300) return "🌳 Eco Hero";
    return "🌍 Planet Saver";
  };


  const handleSaveProfile = () => {
    setEditMode(false);
    localStorage.setItem("user", JSON.stringify(user));
    // notify other components in the same tab
    console.debug("Profile: dispatching localStorageUpdated", { user });
    window.dispatchEvent(new Event("localStorageUpdated"));
    // persist to server if logged in
    if (user._id) {
      axios.put(`http://localhost:5000/api/users/${user._id}`, user)
        .catch(err => console.error("Profile save failed", err));
    }
    alert("Profile updated successfully!");
  };

  const handleChangePassword = () => {
    if (!password.trim()) return;
    alert("Password changed successfully!");
    setPassword("");
    setShowPasswordBox(false);
  };

  return (
    <div className="profile-container">

      <button
        className="back-btn"
        onClick={() => navigate("/dashboard")}
      >
        Back
      </button>

      <h1 className="profile-title">Profile</h1>

      {/* ===== PROFILE HEADER ===== */}
      <div className="profile-header">

        <div
          className="avatar"
          onClick={() => setShowAvatars(!showAvatars)}
        >
          {user.avatar}
        </div>

        <div className="profile-info">

          {editMode ? (
            <>
              <input
                value={user.name}
                onChange={(e) =>
                  setUser({ ...user, name: e.target.value })
                }
              />
              <input
                value={user.email}
                onChange={(e) =>
                  setUser({ ...user, email: e.target.value })
                }
              />
            </>
          ) : (
            <>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
            </>
          )}

          <span className="eco-badge">{getLevel()}</span>

        </div>
      </div>

      {/* ===== AVATAR OPTIONS ===== */}
      {showAvatars && (
        <div className="avatar-options">
          {avatarOptions.map((icon, index) => (
            <div
              key={index}
              className="avatar-choice"
              onClick={() => {
                setUser({ ...user, avatar: icon });
                setShowAvatars(false);
              }}
            >
              {icon}
            </div>
          ))}
        </div>
      )}

      {/* ===== ECO IDENTITY ===== */}
      <div className="eco-identity">
        <div className="identity-card">
          <h3>🏆 Rank</h3>
          <p>#{displayRank}</p>
        </div>


        <div className="identity-card">
          <h3>🔥 Streak</h3>
          <p>{user.streak} Days</p>
        </div>

        <div className="identity-card">
          <h3>🌳 Trees Equivalent</h3>
          <p>{treesEquivalent}</p>
        </div>
      </div>

      {/* ===== ACHIEVEMENTS (WITH SYMBOLS) ===== */}
      <div className="achievement-section">
        <h3>Achievements</h3>

        <div className="badge-grid">
          {achievements.firstHabit && <div className="badge-card">🥇 First Habit</div>}
          {achievements.fiftyPoints && <div className="badge-card">⭐ 50 Points</div>}
          {achievements.streak5 && <div className="badge-card">🔥 5 Day Streak</div>}
          {achievements.ecoContributor && <div className="badge-card">🌍 Eco Contributor</div>}
          {!Object.values(achievements).some(Boolean) && (
            <p className="no-achievements">No achievements yet. Start tracking your habits!</p>
          )}
        </div>
      </div>

      {/* ===== ACCOUNT SETTINGS ===== */}
      <div className="settings-section">
        <h3>Account Settings</h3>

        <div className="settings-buttons">

          {editMode ? (
            <button onClick={handleSaveProfile}>
              Save Profile
            </button>
          ) : (
            <button onClick={() => setEditMode(true)}>
              Edit Profile
            </button>
          )}

          <button
            onClick={() => setShowPasswordBox(!showPasswordBox)}
          >
            Change Password
          </button>

        </div>

        {/* ===== PASSWORD BOX ===== */}
        {showPasswordBox && (
          <div className="password-box">
            <input
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button onClick={handleChangePassword}>
              Update Password
            </button>
          </div>
        )}

      </div>

    </div>
  );
}

export default Profile;
