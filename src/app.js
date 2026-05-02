const express = require("express");
const authRouter = require("./routes/auth.routes");
const { verifyToken, isAdmin } = require("./middleware/auth.middleware");
require("dotenv").config();

const app = express();

app.use(express.json());

app.use("/api/auth", authRouter);

app.get("/api/protected", verifyToken, (req, res) => {
  res.json({
    message: `Hello, ${req.user.username}! Your role is: ${req.user.role}`,
  });
});

app.get("/api/admin-only", verifyToken, isAdmin, (req, res) => {
  res.json({ message: `Welcome, Admin ${req.user.username}!` });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running`);
});
