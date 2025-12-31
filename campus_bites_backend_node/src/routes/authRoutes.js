const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const pool = require("../db/index");
const jwt = require("jsonwebtoken");
require("dotenv").config();

router.post("/register", async (req, res) => {
   
    try{

    const {username, password} = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    const existingUser = await pool.query(
        "SELECT * FROM users WHERE username = $1",
        [username]
    );

    if (existingUser.rows.length > 0) {
        return  res.status(400).json({ message: "Username already exists" });
    }
        const role = 'ADMIN'; 
        const passwordHash = bcrypt.hashSync(password, 10);
        const result = await pool.query(
        `INSERT INTO users (username, password_hash, role)
        VALUES ($1, $2, $3)
        RETURNING id, username, role`,
        [username, passwordHash, role]
        );
        res.status(201).json({ user: result.rows[0] });
    }
        catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);
    
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const userResult = await pool.query(
            "SELECT * FROM USERS WHERE username = $1",
            [username]
        );
        if(userResult.rows.length === 0) {
            return res.status(400).json({ message: "Invalid username or password" });
        }
        const user = userResult.rows[0];
        const isPasswordValid = bcrypt.compare(password, user.password_hash);
        if(!isPasswordValid) {
            return res.status(400).json({ message: "Invalid username or password" });
        }
        token = jwt.sign(
            { id:user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        res.status(200).json({ user: { id: user.id, username: user.username, role: user.role }, token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;