import React, { useState, useEffect } from "react";
import "./index.css";

export default function App() {
  const [bugs, setBugs] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Low");

  const API_URL = "http://localhost:5000/api/bugs";

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setBugs(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error connecting to Node server:", err));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !description) return;

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, priority })
    })
      .then(res => res.json())
      .then(newBug => {
        setBugs([newBug, ...bugs]);
        setTitle("");
        setDescription("");
        setPriority("Low");
      });
  };

  const handleToggle = (id) => {
    fetch(`${API_URL}/${id}`, { method: "PATCH" })
      .then(res => res.json())
      .then(() => {
        setBugs(bugs.map(bug => 
          bug.id === id ? { ...bug, status: bug.status === "Open" ? "Resolved" : "Open" } : bug
        ));
      });
  };

  return (
    <div className="app-container">
      <h1 className="main-title">Bug Tracking Matrix</h1>
      
      <div className="dashboard-layout">
        {/* Left Side Component: Reporting Form */}
        <form onSubmit={handleSubmit} className="bug-form">
          <h3 style={{ marginTop: 0 }}>Report an Issue</h3>
          
          <div className="form-group">
            <label>Bug Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., UI crash on submit" required />
          </div>

          <div className="form-group">
            <label>Detailed Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Steps to replicate..." required />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <button type="submit" className="submit-btn">File Bug Report</button>
        </form>

        {/* Right Side Component: Ticket Activity Feed */}
        <div className="ticket-list-panel">
          <h3 style={{ marginTop: 0 }}>Active Logged Tickets ({bugs.length})</h3>
          {bugs.length === 0 ? (
            <p className="empty-alert">System clear! No open issues flagged.</p>
          ) : (
            bugs.map(bug => {
              const isResolved = bug.status === "Resolved";
              const priorityColor = bug.priority === "High" ? "#ef4444" : bug.priority === "Medium" ? "#f59e0b" : "#3b82f6";
              
              return (
                <div key={bug.id} className="bug-card" style={{ borderLeft: `5px solid ${priorityColor}`, opacity: isResolved ? 0.6 : 1 }}>
                  <div className="card-header">
                    <h4 className="card-title" style={{ textDecoration: isResolved ? "line-through" : "none" }}>
                      {bug.title} <span className="id-tag">#{bug.id}</span>
                    </h4>
                    <button className="toggle-btn" onClick={() => handleToggle(bug.id)}>
                      {isResolved ? "Reopen" : "Resolve"}
                    </button>
                  </div>
                  <p className="card-desc">{bug.description}</p>
                  <div className="badge-row">
                    <span className="badge">{bug.priority} Priority</span>
                    <span className="badge" style={{ backgroundColor: isResolved ? "#d1fae5" : "#fee2e2", color: isResolved ? "#065f46" : "#991b1b" }}>
                      {bug.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}