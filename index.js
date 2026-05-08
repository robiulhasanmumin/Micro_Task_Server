const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const jwt = require('jsonwebtoken');

const app = express();
const port = process.env.PORT || 5000;  

// Middleware
app.use(cors());
app.use(express.json());

 
 const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.5tck6.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // await client.connect();  
    const db = client.db("microTaskDB");
    const userCollection = db.collection("users");

    // JWT Route
    app.post('/jwt', async (req, res) => {
      try {
        const user = req.body;
        const token = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });
        res.send({ token });
      } catch (error) {
        res.status(500).send({ message: "JWT Generation Failed" });
      }
    });

    // User Registration Route
 app.get('/users/:email', async (req, res) => {
    const email = req.params.email;
    const query = { email: email };
    const result = await userCollection.findOne(query);
    res.send(result);
});


    app.post('/users', async (req, res) => {
      try {
        const user = req.body;
        const query = { email: user.email };
        const existingUser = await userCollection.findOne(query);
        
        if (existingUser) {
          return res.send({ message: 'User already exists', insertedId: null });
        }
        
        const result = await userCollection.insertOne(user);
        res.send(result);
      } catch (error) {
        console.error("Error inserting user:", error);
        res.status(500).send({ message: "Database Insertion Failed", error: error.message });
      }
    });



    // best workers route
// best workers route
app.get('/best-workers', async (req, res) => {
    try {
        const result = await userCollection
            .find({ role: "worker" })
            .sort({ coins: -1 })       
            .limit(6)
            .toArray();  
        
        res.send(result);
    } catch (error) {
        console.error("Error:", error);
        res.status(500).send({ message: "Error fetching best workers" });
    }
});






    
    console.log("Successfully connected to MongoDB!");
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('MicroTask Server is running...');
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});