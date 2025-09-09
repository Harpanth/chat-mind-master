import React, { useState } from "react";
import HomePage from "../../Pages/Homepage";
import {
  Avatar,
  Button,
  Checkbox,
  TextField,
  FormControlLabel,
  Grid,
  Typography,
} from "@material-ui/core";
import LockOutlinedIcon from "@material-ui/icons/LockOutlined";
import useStyles from "./LoginFromStyle";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Link } from "react-router-dom";
import CloudUploadIcon from "@material-ui/icons/CloudUpload";
import { useToast } from "@chakra-ui/toast";
import axios from "axios";
import { useHistory } from "react-router";
import { ChatState } from "../../Context/ChatProvider";
import Loader from "../layouts/Loader";

const Signup = () => {
  const classes = useStyles();
  const toast = useToast();
  const history = useHistory();
  const { setIsAuth } = ChatState();

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isValidEmail, setIsValidEmail] = useState(true);

  const [picPreview, setPicPreview] = useState("");
  const [pic, setPic] = useState(null); // File object
  const [picLoading, setPicLoading] = useState(false);
  const [isLoginDisabled, setIsLoginDisabled] = useState(false);

  // Convert file to Base64
  const getBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Submit handler
  const submitHandler = async () => {
    setIsLoginDisabled(true);

    if (password !== confirmPassword) {
      toast({
        title: "Passwords Do Not Match",
        status: "warning",
        duration: 5000,
        isClosable: true,
        position: "bottom",
      });
      setIsLoginDisabled(false);
      return;
    }

    try {
      let base64Pic = "";
      if (pic) {
        base64Pic = await getBase64(pic); // convert image to Base64
      }

      const { data } = await axios.post("/api/user", {
        name,
        email,
        password,
        pic: base64Pic, // send Base64 string
      });

      toast({
        title: "User Created Successfully",
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "bottom",
      });

      localStorage.setItem("userInfo", JSON.stringify(data));
      setIsAuth(true);
      history.push("/chats");
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Internal Server Error",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "bottom",
      });
    } finally {
      setIsLoginDisabled(false);
    }
  };

  // Email validation
  const handleEmailChange = (event) => {
    const newEmail = event.target.value;
    setEmail(newEmail);
    setIsValidEmail(
      newEmail !== "" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)
    );
  };

  // Avatar upload
  const handleAvatarChange = (event) => {
    setPicLoading(true);
    const file = event.target.files[0];
    if (file) {
      setPic(file); // save File object
      const reader = new FileReader();
      reader.onload = () => {
        setPicPreview(reader.result); // for preview only
        setPicLoading(false);
      };
      reader.readAsDataURL(file);
    } else {
      setPicLoading(false);
    }
  };

  const handleShowPasswordClick = () => {
    setShowPassword(!showPassword);
  };

  const isSignInDisabled = !(
    email &&
    password &&
    isValidEmail &&
    confirmPassword &&
    name
  );

  return (
    <>
      <HomePage />

      {picLoading || isLoginDisabled ? (
        <Loader />
      ) : (
        <div className={classes.formContainer}>
          <form className={classes.form}>
            <Avatar className={classes.avatar}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography variant="h5" component="h1" className={classes.heading}>
              Sign in to Your Account
            </Typography>

            {/* Name */}
            <TextField
              label="Name"
              variant="outlined"
              fullWidth
              className={`${classes.nameInput} ${classes.textField}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            {/* Email */}
            <TextField
              label="Email"
              variant="outlined"
              fullWidth
              className={`${classes.emailInput} ${classes.textField}`}
              value={email}
              onChange={handleEmailChange}
              error={!isValidEmail}
              helperText={!isValidEmail && "Please enter a valid email address."}
            />

            {/* Password */}
            <TextField
              label="Password"
              variant="outlined"
              type={showPassword ? "text" : "password"}
              fullWidth
              className={`${classes.passwordInput} ${classes.textField}`}
              InputProps={{
                endAdornment: (
                  <Button
                    variant="outlined"
                    className={classes.showPasswordButton}
                    onClick={handleShowPasswordClick}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </Button>
                ),
              }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {/* Confirm Password */}
            <TextField
              label="Confirm Password"
              variant="outlined"
              type={showPassword ? "text" : "password"}
              fullWidth
              className={`${classes.passwordInput} ${classes.textField}`}
              InputProps={{
                endAdornment: (
                  <Button
                    variant="outlined"
                    className={classes.showPasswordButton}
                    onClick={handleShowPasswordClick}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </Button>
                ),
              }}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {/* Avatar upload */}
            <div className={classes.root}>
              <Avatar
                alt="Avatar Preview"
                src={picPreview}
                className={classes.avatar2}
              />
              <input
                accept="image/*"
                className={classes.input}
                id="avatar-input"
                type="file"
                onChange={handleAvatarChange}
              />
              <label htmlFor="avatar-input">
                <Button
                  variant="contained"
                  color="default"
                  startIcon={<CloudUploadIcon style={{ color: "#FFFFFF" }} />}
                  component="span"
                  className={classes.button}
                >
                  <Typography variant="subtitle1">Upload Avatar</Typography>
                </Button>
              </label>
            </div>

            {/* Checkboxes */}
            <Grid container className={classes.gridcheckbox} justifyContent="flex-start">
              <Grid item>
                <FormControlLabel
                  control={<Checkbox />}
                  label="I Accept The ChatMind Terms & Conditions"
                  className={classes.checkbox}
                />
              </Grid>
              <Grid item>
                <FormControlLabel
                  control={<Checkbox />}
                  label="I Accept The ChatMind Terms Of Use"
                  className={classes.checkbox}
                />
              </Grid>
            </Grid>

            <Typography variant="body2" className={classes.termsAndConditionsText}>
              I acknowledge ChatMind will use my information in accordance with its{" "}
              <a href="#" className={classes.privacyText}>
                Privacy Policy
              </a>
              .
            </Typography>

            {/* Submit */}
            <Button
              variant="contained"
              className={classes.loginButton}
              fullWidth
              disabled={isSignInDisabled}
              onClick={submitHandler}
            >
              Create Account
            </Button>

            <Typography variant="body1" align="center" style={{ marginTop: "1rem" }}>
              Already have an account?
              <Link to="/" className={classes.createAccount}>
                Login
              </Link>
            </Typography>
          </form>
        </div>
      )}
    </>
  );
};

export default Signup;
