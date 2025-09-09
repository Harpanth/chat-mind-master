const asyncWrapper = require("../middleWare/asyncWrapper");
const UserModel = require("../model/UserModel");
const sendJwtToken = require("../appUtills/jwtToken");
const cloudinary = require("cloudinary");
const ErrorHandler = require("../appUtills/error");

// >>>>>> Get/Search Users (excluding current user) <<<<<<<<
exports.allSearchUser = asyncWrapper(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
        ],
      }
    : {};

  const users = await UserModel.find(keyword).find({
    _id: { $ne: req.user._id },
  });

  res.status(200).json(users);
});

// >>>>> Register User <<<<<<<<<
exports.registerUser = asyncWrapper(async (req, res, next) => {
  const { name, email, password, pic } = req.body;

  if (!name || !email || !password) {
    return next(new ErrorHandler("Please Enter all the Fields", 400));
  }

  const userExists = await UserModel.findOne({ email });
  if (userExists) {
    return next(new ErrorHandler("User already exists", 400));
  }

  // Upload pic if provided, else set default avatar
  let avatarUrl = "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";
  if (pic) {
    const myCloud = await cloudinary.v2.uploader.upload(pic, {
      folder: "profile",
      width: 150,
      crop: "scale",
    });
    avatarUrl = myCloud.secure_url;
  }

  const user = await UserModel.create({
    name,
    email,
    password,
    pic: avatarUrl,
  });

  if (user) {
    sendJwtToken(user, 201, res);
  } else {
    return next(new ErrorHandler("Bad request", 400));
  }
});

// >>>>>> Login User <<<<<<<<
exports.loginController = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Please Enter Email & Password", 400));
  }

  const user = await UserModel.findOne({ email }).select("+password");
  if (!user) {
    return next(new ErrorHandler("Invalid email or password", 401));
  }

  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    return next(new ErrorHandler("Invalid email or password", 401));
  }

  sendJwtToken(user, 200, res);
});

// >>>>>> Logout User <<<<<<<<
exports.logoutUser = asyncWrapper(async (req, res) => {
  res
    .status(200)
    .cookie("token", null, {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json({
      success: true,
      message: "Logged out successfully",
    });
});

// >>>>>> Load User (Get profile of logged-in user) <<<<<<<<
exports.loadUser = asyncWrapper(async (req, res) => {
  const user = await UserModel.findById(req.user._id);
  res.status(200).json(user);
});
// >>>>>> Update User Profile <<<<<<<<