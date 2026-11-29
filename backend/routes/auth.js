
const express = require("express");
const bcrypt = require("bcryptjs");

const db = require("../database");

const router = express.Router();

/*
 APPLICATION LOGGING FUNCTION
 Logs events in JSON format to Docker stdout.
 CloudWatch Agent will collect these logs.
*/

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

    // Hash user password
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      `
      INSERT INTO users
      (username, email, password)
      VALUES (?, ?, ?)
      `,
      [username, email, hashedPassword],

      function (err) {
        if (err) {
          // Log failed signup
          logEvent("USER_SIGNUP", {
            username,
            status: "FAILED",
            reason: "USER_ALREADY_EXISTS_OR_DATABASE_ERROR"
          });

          return res.status(400).json({
            message: "User already exists"
          });
        }

        // Log successful signup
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
    // Log application error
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
    `
    SELECT * FROM users
    WHERE email = ?
    `,
    [email],

    async (err, user) => {

      // Database error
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

      // User does not exist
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
        // Compare entered password with stored hash
        const validPassword = await bcrypt.compare(
          password,
          user.password
        );

        // Incorrect password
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

        // Successful login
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
