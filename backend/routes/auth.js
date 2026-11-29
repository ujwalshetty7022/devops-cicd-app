const express = require("express");
const bcrypt = require("bcryptjs");

const db = require("../database");

const router = express.Router();

/*
 SIGNUP
*/

router.post("/signup", async (req, res) => {
  try {

    const { username, email, password } = req.body;

    const hashedPassword =
      await bcrypt.hash(password, 10);

    db.run(
      `
      INSERT INTO users
      (username,email,password)
      VALUES(?,?,?)
      `,
      [username, email, hashedPassword],

      function (err) {

        if (err) {
          return res.status(400).json({
            message: "User already exists"
          });
        }

        res.json({
          message: "Signup Successful"
        });

      }
    );

  } catch (error) {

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
    WHERE email=?
    `,
    [email],

    async (err, user) => {

      if (!user) {

        return res.status(401).json({
          message: "Invalid Credentials"
        });

      }

      const validPassword =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!validPassword) {

        return res.status(401).json({
          message: "Invalid Credentials"
        });

      }

      res.json({
        message: "Login Successful",
        username: user.username
      });

    }

  );

});

module.exports = router;
