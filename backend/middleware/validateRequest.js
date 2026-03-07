export const validateRegisterRequest = (req, res, next) => {
  const { fullName, username, password, confirmPassword, gender } = req.body;
  if (!fullName || !username || !password || !confirmPassword || !gender) {
    return res.status(400).json({
      message: 'All fields are required (fullName, username, password, confirmPassword, gender)',
      success: false
    });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({
      message: 'Passwords do not match',
      success: false
    });
  }
  next();
};

export const validateLoginRequest = (req, res, next) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      message: 'Username and password are required',
      success: false
    });
  }
  next();
};