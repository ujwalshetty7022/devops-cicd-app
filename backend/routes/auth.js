
const express = require("express");
const bcrypt = require("bcryptjs");

const db = require("../database");

const router = express.Router();

// Write structured application logs to Docker stdout
function logEvent(event, details = {}) {
  console.log(
    JSON.stringify({
      event,
      ...details,
      timestamp: new Date().toISOString()
    })
  );
}

/*
 SIGNUP
*/
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
      [username, email, hashedPassword],
      function (err) {
        if (err) {
          logEvent("USER_SIGNUP", {
            username,
            status: "FAILED"
          });

          return res.status(400).json({
            message: "User already exists"
          });
        }

        logEvent("USER_SIGNUP", {
          username,
          status: "SUCCESS"
        });

        res.json({
          message: "Signup Successful"
        });
      }
    );
  } catch (error) {
    logEvent("APPLICATION_ERROR", {
      operation: "USER_SIGNUP",
      status: "FAILED",
      error: error.message
    });

    res.status(500).json({
      message: error.message
    });
  }
});

/*
 LOGIN
*/
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    `SELECT * FROM users WHERE email = ?`,
    [email],
    async (err, user) => {
      if (err) {
        logEvent("APPLICATION_ERROR", {
          operation: "USER_LOGIN",
          status: "FAILED",
          error: err.message
        });

        return res.status(500).json({
          message: "Database error"
        });
      }

      if (!user) {
        logEvent("USER_LOGIN", {
          status: "FAILED",
          reason: "INVALID_CREDENTIALS"
        });

        return res.status(401).json({
          message: "Invalid Credentials"
        });
      }

      try {
        const validPassword = await bcrypt.compare(
          password,
          user.password
        );

        if (!validPassword) {
          logEvent("USER_LOGIN", {
            username: user.username,
            status: "FAILED",
            reason: "INVALID_CREDENTIALS"
          });

          return res.status(401).json({
            message: "Invalid Credentials"
          });
        }

        logEvent("USER_LOGIN", {
          username: user.username,
          status: "SUCCESS"
        });

        res.json({
          message: "Login Successful",
          username: user.username
        });
      } catch (error) {
        logEvent("APPLICATION_ERROR", {
          operation: "USER_LOGIN",
          status: "FAILED",
          error: error.message
        });

        res.status(500).json({
          message: "Login failed"
        });
      }
    }
  );
});

/*
 LOGOUT
*/
router.post("/logout", (req, res) => {
  const { username } = req.body;

  logEvent("USER_LOGOUT", {
    username: username || "unknown",
    status: "SUCCESS"
  });

  res.json({
    message: "Logout Successful"
  });
});

module.exports = router;
