const { MongoClient, ObjectId } = require('mongodb');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ✅ Local MongoDB Compass connection string
const uri = "mongodb://127.0.0.1:27017"; 
const client = new MongoClient(uri);
const port = 5004;

async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("✅ Connected successfully to MongoDB (Compass local)");

    app.listen(port, () => {
      console.log("🚀 Server started at port : " + port);
    });

  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error);
  } 
}

connectToMongoDB();

const myDb = client.db("palettepop");

// ✅ Fetch all cars
app.get("/allcars", async (req, res) => {
  try {
    const data = await myDb.collection("cars").find({});
    const carsArr = await data.toArray();
    res.send(carsArr);
  } catch (err) {
    console.error("Error fetching cars:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Login route
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = await myDb.collection("user").findOne({ email: email });

    if (!data) {
      return res.status(404).json({ error_msg: "User not found" });
    }

    const isCorrect = await bcrypt.compare(password, data.password);

    if (isCorrect) {
      const payLoad = { userData: data };
      const token = jwt.sign(payLoad, "my_secret_token");
      res.status(200).json({ jwt_token: token });
    } else {
      res.status(401).json({ error_msg: "Username and password didn't match!!!" });
    }

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Create user
app.post("/create", async (req, res) => {
  try {
    const { name, age, password, email } = req.body;
    const hashPassword = await bcrypt.hash(password, 10);

    const userInserted = await myDb.collection("user").insertOne({
      name: name,
      age: age,
      password: hashPassword,
      email: email
    });

    res.send(userInserted);
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Update user
app.put("/update/:id", async (req, res) => {
  try {
    const { name, age, status } = req.body;
    const { id } = req.params;

    const userUpdated = await myDb.collection("user").updateOne(
      { _id: new ObjectId(id) },
      { $set: { name: name, age: age, status: status } }
    );

    res.send(userUpdated);
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});
