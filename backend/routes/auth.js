const express = require("express");
const bcrypt = require("bcryptjs");

const db = require("../database");

const router = express.Router();

/*
===================================================
APPLICATION AUDIT LOGGER
===================================================
*/

function logEvent(event, details = {}) {

  const log = {
    event,
    ...details,
    timestamp: new Date().toISOString()
  };

  console.log(JSON.stringify(log));

}

/*
===================================================
SIGNUP
===================================================
*/

router.post("/signup", async (req, res) => {

  try {

    const { username, email, password } = req.body || {};

    logEvent("SIGNUP_ATTEMPT", {
      username,
      email
    });

    if (!username || !email || !password) {

      logEvent("SIGNUP_FAILED", {
        reason: "MISSING_REQUIRED_FIELDS"
      });

      return res.status(400).json({
        message: "Username, email and password are required"
      });

    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const hashedPassword =
      await bcrypt.hash(password, 10);

    db.run(
      `
      INSERT INTO users
      (username,email,password)
      VALUES(?,?,?)
      `,
      [
        username.trim(),
        normalizedEmail,
        hashedPassword
      ],

      function (err) {

        if (err) {

          logEvent("SIGNUP_FAILED", {
            username,
            email: normalizedEmail,
            reason:
              err.code === "SQLITE_CONSTRAINT"
                ? "USER_ALREADY_EXISTS"
                : "DATABASE_INSERT_FAILED"
          });

          if (
            err.code === "SQLITE_CONSTRAINT"
          ) {

            return res.status(409).json({
              message: "User already exists"
            });

          }

          return res.status(500).json({
            message:
              "Signup failed due to a database error"
          });

        }

        logEvent("SIGNUP_SUCCESS", {
          userId: this.lastID,
          username: username.trim(),
          email: normalizedEmail
        });

        return res.status(201).json({
          message: "Signup Successful"
        });

      }
    );

  } catch (error) {

    logEvent("APPLICATION_ERROR", {
      operation: "SIGNUP",
      errorType:
        error.name || "UnknownError"
    });

    return res.status(500).json({
      message: "Signup failed"
    });

  }

});

/*
===================================================
LOGIN
===================================================
*/

router.post("/login", (req, res) => {

  const { email, password } = req.body || {};

  logEvent("LOGIN_ATTEMPT", {
    email
  });

  if (!email || !password) {

    logEvent("LOGIN_FAILED", {
      reason: "MISSING_REQUIRED_FIELDS"
    });

    return res.status(400).json({
      message:
        "Email and password are required"
    });

  }

  const normalizedEmail =
    email.trim().toLowerCase();

  db.get(
    `
    SELECT *
    FROM users
    WHERE email = ?
    `,
    [normalizedEmail],

    async (err, user) => {

      if (err) {

        logEvent("APPLICATION_ERROR", {
          operation: "LOGIN",
          errorType: "DATABASE_ERROR"
        });

        return res.status(500).json({
          message: "Database error"
        });

      }

      if (!user) {

        logEvent("LOGIN_FAILED", {
          email: normalizedEmail,
          reason: "USER_NOT_FOUND"
        });

        return res.status(401).json({
          message: "Invalid Credentials"
        });

      }

      try {

        const validPassword =
          await bcrypt.compare(
            password,
            user.password
          );

        if (!validPassword) {

          logEvent("LOGIN_FAILED", {
            username: user.username,
            email: user.email,
            reason: "INVALID_PASSWORD"
          });

          return res.status(401).json({
            message: "Invalid Credentials"
          });

        }

        logEvent("LOGIN_SUCCESS", {
          userId: user.id,
          username: user.username,
          email: user.email
        });

        return res.json({
          message: "Login Successful",
          username: user.username
        });

      } catch (error) {

        logEvent("APPLICATION_ERROR", {
          operation: "LOGIN",
          errorType:
            error.name || "UnknownError"
        });

        return res.status(500).json({
          message: "Login failed"
        });

      }

    }
  );

});

/*
===================================================
LOGOUT
===================================================
*/

router.post("/logout", (req, res) => {

  const { username } = req.body || {};

  logEvent("LOGOUT_SUCCESS", {
    username: username || "unknown"
  });

  return res.json({
    message: "Logout Successful"
  });

});

module.exports = router;