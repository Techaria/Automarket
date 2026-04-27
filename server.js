const express = require("express");
const cors = require("cors");
const carRoutes = require("./routes/carRoutes");
const compression = require("compression");

const app = express();

app.use(cors());
app.use(compression());


// static frontend
app.use(
  express.static("public", {
    maxAge: "7d",
    etag: true
  })
);
app.use("/uploads", express.static("uploads"));

// body parsers (safe for non-multipart)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// routes
app.use("/api/cars", carRoutes);

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/home.html");
});

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
