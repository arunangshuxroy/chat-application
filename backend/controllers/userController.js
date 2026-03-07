import mongoose from "mongoose";
import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
	try {
		// Return clear error if DB isn't connected yet
		if (mongoose.connection.readyState !== 1) {
			return res.status(503).json({ message: "Database not connected. Try again shortly.", success: false });
		}

		const { fullName, username, password, confirmPassword, gender } = req.body;
		if (!fullName || !username || !password || !confirmPassword || !gender) {
			return res.status(400).json({ message: "All fields are required", success: false });
		}
		if (password !== confirmPassword) {
			return res.status(400).json({ message: "Password do not match", success: false });
		}

		const existing = await User.findOne({ username });
		if (existing) {
			return res.status(400).json({ message: "Username already exists, try a different one", success: false });
		}
		const hashedPassword = await bcrypt.hash(password, 10);

		const maleProfilePhoto = `https://avatar.iran.liara.run/public/boy?username=${username}`;
		const femaleProfilePhoto = `https://avatar.iran.liara.run/public/girl?username=${username}`;

		const newUser = await User.create({
			fullName,
			username,
			password: hashedPassword,
			profilePhoto: gender === "male" ? maleProfilePhoto : femaleProfilePhoto,
			gender
		});

		if (!newUser) {
			return res.status(500).json({ message: "Failed to create account", success: false });
		}

		return res.status(201).json({
			message: "Account created successfully.",
			success: true
		});
	} catch (error) {
		console.error("Registration error:", error);
		return res.status(500).json({ message: "Internal server error", success: false });
	}
};

export const login = async (req, res) => {
	try {
		// Return clear error if DB isn't connected yet
		if (mongoose.connection.readyState !== 1) {
			return res.status(503).json({ message: "Database not connected. Try again shortly.", success: false });
		}

		const { username, password } = req.body;
		if (!username || !password) {
			return res.status(400).json({
				message: "All fields are required",
				success: false
			});
		}
		const user = await User.findOne({ username });
		if (!user) {
			return res.status(400).json({
				message: "Incorrect username or password",
				success: false
			});
		}
		const isPasswordMatch = await bcrypt.compare(password, user.password);
		if (!isPasswordMatch) {
			return res.status(400).json({
				message: "Incorrect username or password",
				success: false
			});
		}

		const jwtSecret = process.env.JWT_SECRET_KEY;
		if (!jwtSecret) {
			console.error('JWT_SECRET_KEY is not set in environment');
			return res.status(500).json({ message: "Server misconfiguration (missing JWT secret)", success: false });
		}

		const tokenData = { userId: user._id };
		const token = jwt.sign(tokenData, jwtSecret, { expiresIn: '1d' });

		// cookie options: use secure + SameSite none in production (HTTPS). For local dev use lax and secure=false.
		const isProd = process.env.NODE_ENV === 'production';
		const cookieOptions = {
			maxAge: 1 * 24 * 60 * 60 * 1000,
			httpOnly: true,
			secure: isProd,
			sameSite: isProd ? 'none' : 'lax',
			path: '/'
		};

		return res.status(200)
			.cookie("token", token, cookieOptions)
			.json({
				success: true,
				_id: user._id,
				username: user.username,
				fullName: user.fullName,
				profilePhoto: user.profilePhoto
			});
	} catch (error) {
		console.error("Login error:", error);
		return res.status(500).json({
			message: "Internal server error",
			success: false
		});
	}
};

export const logout = (req, res) => {
	try {
		return res.status(200).cookie("token", "", { maxAge: 0, path: '/' }).json({
			message: "logged out successfully."
		});
	} catch (error) {
		console.error('Logout error:', error);
		return res.status(500).json({ message: 'Internal server error' });
	}
};

export const getOtherUsers = async (req, res) => {
	try {
		const loggedInUserId = req.id || req.userId || (req.cookies && req.cookies.userId);
		const otherUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password");
		return res.status(200).json(otherUsers);
	} catch (error) {
		console.error('getOtherUsers error:', error);
		return res.status(500).json({ message: 'Internal server error' });
	}
};