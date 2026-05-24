import bcrypt from "bcryptjs";
import User from '../models/userModel.js';
import ApiError from '../errorHandlers/ApiError.js';
import asyncWrapper from '../errorHandlers/asyncWrapper.js';

export const createAdmin = asyncWrapper(
  async (req, res, next) => {
    const { firstName, lastName, email, password } = req.body;

    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return next(
        new ApiError(400, 'User with this email already exists')
      );
    }

    const admin = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: 'admin',
    });

    res.status(201).json({
      success: true,
      data: admin,
    });
  }
);