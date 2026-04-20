import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from "react-hot-toast"
import { useDispatch } from "react-redux";
import { setAuthUser } from '../redux/userSlice';
import axiosInstance from '../services/axiosConfig';

const Login = () => {
  const [user, setUser] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!user.username || !user.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const response = await axiosInstance.post('/api/v1/user/login', user);
      if (response?.data?.success) {
        setUser({ username: "", password: "" });
        dispatch(setAuthUser(response.data));
        toast.success('Welcome back!');
        navigate("/");
      } else {
        throw new Error(response?.data?.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-title">🕷️ Spider-Verse HQ</div>
        <div className="auth-subtitle">With great power comes great chats, Web-Slinger</div>
        <form onSubmit={onSubmitHandler}>
          <label className="auth-label">Username</label>
          <input
            value={user.username}
            onChange={(e) => setUser({ ...user, username: e.target.value })}
            className="auth-input"
            type="text"
            placeholder="Enter your username"
            autoComplete="username"
          />
          <label className="auth-label">Password</label>
          <input
            value={user.password}
            onChange={(e) => setUser({ ...user, password: e.target.value })}
            className="auth-input"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? '🕸️ Spinning web...' : '🕷️ WEB IN'}
          </button>
        </form>
        <p className="auth-footer">
          New to the Spider-Verse?{' '}
          <Link to="/signup" className="auth-link">Join the Web</Link>
        </p>
      </div>
    </div>
  )
}

export default Login