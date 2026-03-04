
import React, { useState, useEffect } from "react";
import "./Analytics.css";
import {
  ResponsiveContainer,
  Tooltip,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from "recharts";
import { useNavigate } from "react-router-dom";
import "./Analytics.css";

function Analytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [points, setPoints] = useState(0);
  const [habits, setHabits] = useState([]);

  // load user data and habits from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setPoints(parsedUser.points || 0);
        setHabits(parsedUser.habits || []);
      }

      console.debug("Analytics: loadUser invoked", { storedUser });
    };
    
    loadUser();
    
    // listen for storage changes from Dashboard for real-time updates
    window.addEventListener("storage", loadUser);
    window.addEventListener("localStorageUpdated", loadUser);
    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("localStorageUpdated", loadUser);
    };
  }, []);

  /* ===== Calculate Real Analytics Stats ===== */
  const completedTotal = habits.filter(h => h.completed).length;
  const totalHabitsCount = habits.length || 1;
  const completionPercentage = Math.round((completedTotal / totalHabitsCount) * 100);
  
  // category breakdown
  const categoryStats = {};
  habits.forEach(h => {
    const cat = h.category || "Awareness";
    if (!categoryStats[cat]) categoryStats[cat] = { total: 0, completed: 0 };
    categoryStats[cat].total += 1;
    if (h.completed) categoryStats[cat].completed += 1;
  });
  
  // find top category
  const topCategory = Object.entries(categoryStats).reduce((max, [cat, stats]) => {
    const rate = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
    return rate > (max.rate || 0) ? { name: cat, rate, ...stats } : max;
  }, {});
  
  // daily average
  const dailyAverage = points > 0 ? (points / ((user?.streak || 1))).toFixed(1) : 0;
  
  // environmental impact
  const treesPlanted = Math.floor(completedTotal / 5); // 1 tree per 5 habits
  const waterSaved = (completedTotal * 5).toFixed(0); // liters

  /* ===== Generate Dynamic Radar Data ===== */
  const generateRadarData = () => {
    const categories = { Energy: 0, Water: 0, Waste: 0, Transport: 0, Awareness: 0 };
    
    habits.forEach(h => {
      if (h.completed) {
        const cat = h.category || "Awareness";
        categories[cat] = (categories[cat] || 0) + 10;
      }
    });
    
    // base scores on points and normalize
    const baseScore = Math.min(points, 100);
    return Object.entries(categories).map(([category, value]) => ({
      category,
      value: Math.min(value + baseScore * 0.5, 100)
    }));
  };

  const radarData = generateRadarData();

  /* ===== Score Calculation ===== */
  // compute eco score capped at 100
  const score = Math.min(points, 100);

  const projectedCO2 = (points * 0.02 * 30).toFixed(1);

  return (
    <div className="analytics-container">

      <div className="analytics-header">
        <button
          className="back-btn"
          onClick={() => navigate("/dashboard")}
        >
          Back
        </button>
        <h1>Advanced Eco Intelligence</h1>
      </div>

      {/* ===== ECO SCORE ===== */}
      <div className="eco-score-card">
        <div className="score-circle">
          <h2>{score}</h2>
          <span>/100</span>
        </div>

        <div className="score-details">
          <h3>Eco Performance Score</h3>
          <p>Calculated from your weekly sustainability behavior.</p>
          <p className="highlight">
            🌍 Projected 30-Day CO₂ Savings: {projectedCO2} kg
          </p>
        </div>
      </div>

      {/* ===== RADAR CHART ===== */}
      <div className="chart-card">
        <h3>Sustainability Strength Analysis</h3>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart outerRadius={150} data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="category" />
            <PolarRadiusAxis angle={30} domain={[0, 100]} />
            <Radar
              name="Performance"
              dataKey="value"
              stroke="#4a4a8a"
              fill="#6366f1"
              fillOpacity={0.6}
            />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* ===== HABIT STATISTICS ===== */}
      <div className="stats-grid">
        <div className="stat-card">
          <h4>📊 Completion Rate</h4>
          <p className="stat-value">{completionPercentage}%</p>
          <p className="stat-label">{completedTotal} of {totalHabitsCount} habits</p>
        </div>
        
        <div className="stat-card">
          <h4>💚 Top Category</h4>
          <p className="stat-value">{topCategory.name || "N/A"}</p>
          <p className="stat-label">{Math.round(topCategory.rate || 0)}% completion</p>
        </div>
        
        <div className="stat-card">
          <h4>📈 Daily Average</h4>
          <p className="stat-value">{dailyAverage} pts</p>
          <p className="stat-label">per day this streak</p>
        </div>
      </div>

      {/* ===== ENVIRONMENTAL IMPACT ===== */}
      <div className="impact-card">
        <h3>🌍 Environmental Impact</h3>
        
        <div className="impact-metrics">
          <div className="impact-item">
            <span className="impact-icon">🌳</span>
            <div>
              <h4>Trees Equivalent</h4>
              <p>{treesPlanted} trees</p>
              <small>Based on habit completions</small>
            </div>
          </div>
          
          <div className="impact-item">
            <span className="impact-icon">💧</span>
            <div>
              <h4>Water Saved</h4>
              <p>{waterSaved}L</p>
              <small>Estimated savings</small>
            </div>
          </div>
          
          <div className="impact-item">
            <span className="impact-icon">🌱</span>
            <div>
              <h4>CO₂ Reduced</h4>
              <p>{projectedCO2} kg</p>
              <small>30-day projection</small>
            </div>
          </div>
        </div>
      </div>
      
      {/* ===== CATEGORY BREAKDOWN ===== */}
      <div className="category-breakdown">
        <h3>📋 Habit Breakdown by Category</h3>
        <div className="category-list">
          {Object.entries(categoryStats).map(([category, stats]) => {
            const categoryRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
            return (
              <div key={category} className="category-item">
                <div className="category-info">
                  <h4>{category}</h4>
                  <p>{stats.completed}/{stats.total} completed</p>
                </div>
                <div className="category-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${categoryRate}%` }}
                    />
                  </div>
                  <span className="progress-percent">{categoryRate}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

export default Analytics;
