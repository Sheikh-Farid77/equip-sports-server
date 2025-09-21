require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 5000;

//middleware
app.use(cors({
  origin: ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.8qgmq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const productCollection = client.db("sportsDB").collection("products");
    const equipCollection = client.db("sportsDB").collection("equipProducts");

    //jwt implement
    // app.post("/jwt", async (req, res) => {
    //   const user = req.body;
    //   const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "1hr" });
     
    //   res
    //   .cookie('token', token, {
    //     httpOnly: true,
    //     secure: false,
    //   })
    //   .send({success: true});
    // });

    // create product
    app.post("/product", async (req, res) => {
      const newProduct = req.body;
      const result = await productCollection.insertOne(newProduct);
      res.send(result);
    });

    //get all products
    app.get("/products", async (req, res) => {
      const products = productCollection.find();
      const result = await products.toArray();
      res.send(result);
    });

    // get limit product
    app.get("/limit_products", async (req, res) => {
      const products = productCollection.find().limit(4);
      const result = await products.toArray();
      res.send(result);
    });

    // get single product
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productCollection.findOne(query);
      res.send(result);
    });

    // equip Products
    // post products
    app.post("/equip", async (req, res) => {
      const newProduct = req.body;
      const result = await equipCollection.insertOne(newProduct);
      res.send(result);
    });

    // get equip products
    app.get("/equip", async (req, res) => {
      const email = req.query.email;
      const query = { email: email };
      const products = equipCollection.find(query);
      const result = await products.toArray();
      res.send(result);
    });

    // get single equip product
    app.get("/equip/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await equipCollection.findOne(query);
      res.send(result);
    });

    // edit equip product
    app.patch("/equip/edit/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const product = req.body;
      const updatedProduct = {
        $set: {
          name: product.name,
          price: product.price,
          category: product.category,
          description: product.description,
          stock: product.stock,
          rating: product.rating,
          extraItem: product.extraItem,
          deliveryTime: product.deliveryTime,
          photo: product.photo,
        },
      };
      const result = await equipCollection.updateOne(
        filter,
        updatedProduct,
        options
      );
      res.send(result);
    });

    // delete equip product
    app.delete("/equip/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await equipCollection.deleteOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("EquiSports is running");
});

app.listen(port, () => {
  console.log(`This app listening on port ${port}`);
});
