import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

// Helper to generate token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  // In a real app, you'd also check a password.
  const user = await User.findOne({ name });

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    // For this app, let's deny login if user doesn't exist from seed.
    res.status(401).json({ message: 'Invalid username. Try "abhymanu@acceptor" or the other seeded user.' });
  }
};

export { authUser };