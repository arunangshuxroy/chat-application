import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";
import axiosInstance from '../services/axiosConfig';

const Signup = () => {
  const [user, setUser] = useState({
    fullName: "", username: "", password: "", confirmPassword: "", gender: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!user.fullName || !user.username || !user.password || !user.confirmPassword || !user.gender) {
      toast.error('Please fill in all fields');
      return;
    }
    if (user.password !== user.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const response = await axiosInstance.post('/api/v1/user/register', user);
      if (response?.data?.success) {
        toast.success(response.data.message || 'Account created!');
        navigate("/login");
      } else {
        throw new Error(response?.data?.message || 'Registration failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
    setUser({ fullName: "", username: "", password: "", confirmPassword: "", gender: "" });
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-title">🕸️ New Web-Slinger</div>
        <div className="auth-subtitle">Join the Spider-Verse Network</div>
        <form onSubmit={onSubmitHandler}>
          <label className="auth-label">Hero Name</label>
          <input
            value={user.fullName}
            onChange={(e) => setUser({ ...user, fullName: e.target.value })}
            className="auth-input" type="text" placeholder="Your spider alias"
          />
          <label className="auth-label">Web Handle</label>
          <input
            value={user.username}
            onChange={(e) => setUser({ ...user, username: e.target.value })}
            className="auth-input" type="text" placeholder="Choose your web handle"
          />
          <label className="auth-label">Secret Code</label>
          <input
            value={user.password}
            onChange={(e) => setUser({ ...user, password: e.target.value })}
            className="auth-input" type="password" placeholder="Create your secret code"
          />
          <label className="auth-label">Confirm Secret Code</label>
          <input
            value={user.confirmPassword}
            onChange={(e) => setUser({ ...user, confirmPassword: e.target.value })}
            className="auth-input" type="password" placeholder="Confirm your secret code"
          />
          <label className="auth-label">Gender</label>
          <div className="auth-gender-row">
            <button
              type="button"
              className={`auth-gender-btn ${user.gender === 'male' ? 'selected' : ''}`}
              onClick={() => setUser({ ...user, gender: 'male' })}
            >
              👨 Male
            </button>
            <button
              type="button"
              className={`auth-gender-btn ${user.gender === 'female' ? 'selected' : ''}`}
              onClick={() => setUser({ ...user, gender: 'female' })}
            >
              👩 Female
            </button>
          </div>
          <button type='submit' className='auth-btn' disabled={loading}>
            {loading ? '🕸️ Spinning web...' : '🕷️ SPIN YOUR WEB'}
          </button>
        </form>
        <p className="auth-footer">
          Already in the Spider-Verse?{' '}
          <Link to="/login" className="auth-link">Web In</Link>
        </p>
      </div>
    </div>
  )
}

export default Signup