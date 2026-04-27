const express = require("express");
const router = express.Router();
const db = require("../config/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cache = require("../utils/cache");


/* ================= UPLOAD CONFIG ================= */

const uploadDir = path.join(__dirname, "../public/uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif/;
  if (allowed.test(file.mimetype)) cb(null, true);
  else cb(new Error("Only images allowed"));
};

const upload = multer({ storage, fileFilter });

/* ================= ADD CAR ================= */
router.post("/", upload.single("image"), (req, res) => {
  const image = req.file ? `/uploads/${req.file.filename}` : null;

  const sql = `
    INSERT INTO cars
    (title, brand, model, year, price, mileage, fuel_type, transmission, car_condition, description, image)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `;

  db.query(sql, [
    req.body.title,
    req.body.brand,
    req.body.model,
    req.body.year,
    req.body.price,
    req.body.mileage,
    req.body.fuel_type,
    req.body.transmission,
    req.body.car_condition,
    req.body.description,
    image
  ], err => {
    if (err) return res.status(500).json(err);
    cache.del("all_cars");
    res.json({ message: "Car added successfully" });
  });
});

/* ================= GET ALL CARS ================= */
router.get("/", (req, res) => {
  const cachedCars = cache.get("all_cars");
  if (cachedCars) return res.json(cachedCars);

  db.query("SELECT * FROM cars ORDER BY id DESC", (err, cars) => {
    if (err) return res.status(500).json(err);
    cache.set("all_cars", cars);
    res.json(cars);
  });
});

/* ================= GET SINGLE CAR ================= */
router.get("/:id", (req, res) => {
  db.query("SELECT * FROM cars WHERE id=?", [req.params.id], (err, car) => {
    if (err) return res.status(500).json(err);
    if (!car.length) return res.status(404).json({ message: "Car not found" });
    res.json(car[0]);
  });
});

/* ================= UPDATE CAR (FIXED) ================= */
router.put("/:id", upload.single("image"), (req, res) => {
  let fields = {
    title: req.body.title,
    brand: req.body.brand,
    model: req.body.model,
    year: req.body.year,
    price: req.body.price,
    mileage: req.body.mileage,
    fuel_type: req.body.fuel_type,
    transmission: req.body.transmission,
    car_condition: req.body.car_condition,
    description: req.body.description
  };

  if (req.file) {
    fields.image = `/uploads/${req.file.filename}`;
  }

  db.query(
    "UPDATE cars SET ? WHERE id=?",
    [fields, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (!result.affectedRows)
        return res.status(404).json({ message: "Car not found" });
      cache.del("all_cars");
      res.json({ message: "Car updated successfully" });
    }
  );
});

/* ================= DELETE CAR ================= */
router.delete("/:id", (req, res) => {
  db.query("DELETE FROM cars WHERE id=?", [req.params.id], err => {
    if (err) return res.status(500).json(err);
    cache.del("all_cars");
    res.json({ message: "Car deleted successfully" });
  });
});

module.exports = router;
