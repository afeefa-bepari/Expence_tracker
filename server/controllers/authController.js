import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import {
  getRefreshCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';

function sendAuthResponse(res, user, statusCode = 200) {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

  return res.status(statusCode).json({
    success: true,
    accessToken,
    user: user.toSafeObject(),
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, currency } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const user = await User.create({ name, email, password, currency });
    return sendAuthResponse(res, user, 201);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    return sendAuthResponse(res, user, 200);
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      throw new ApiError(401, 'Refresh token missing.');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      throw new ApiError(401, 'Invalid or expired refresh token.');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'User account no longer exists.');
    }

    return sendAuthResponse(res, user, 200);
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  res.clearCookie('refreshToken', {
    ...getRefreshCookieOptions(),
    maxAge: 0,
  });
  return res.json({ success: true, message: 'Logged out successfully.' });
}

export async function getMe(req, res) {
  return res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
}

export async function updateProfile(req, res, next) {
  try {
    const allowedFields = ['name', 'currency', 'monthlyBudget', 'theme'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    }

    await req.user.save();
    return res.json({
      success: true,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}
