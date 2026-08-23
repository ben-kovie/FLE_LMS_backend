import jwt from "jsonwebtoken";
import  User from "../models/userModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import  asyncWrapper  from "../errorHandlers/asyncWrapper.js";

export const protect = asyncWrapper(
  async (req, res, next) => {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith(  "Bearer"  )
    ) { token = req.headers.authorization.split(  " "  )[1]; }

    if (!token) { throw new ApiError( 401, "Not authorized, no token" ); }

    let decoded;
    try {
      decoded = jwt.verify( token, process.env.JWT_SECRET );
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw new ApiError( 401, "Session expired. Please log in again." );
      }
      throw new ApiError( 401, "Invalid token. Please log in again." );
    }

    const user = await User.findById(  decoded.id ).select("-password");

    if (!user) { throw new ApiError( 401, "User not found"  );
    }

    if (!user.isActive) {
      throw new ApiError( 401, "Your account has been deactivated. Please contact an admin." );
    }

    req.user = user;

    next();
  }
);

export const authorizeRoles =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        "Access denied"
      );
    }

    next();
  };