const express = require("express");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
app.use(express.json());

app.use("/orders", orderRoutes);

app.listen(3000, () => {
    console.log("server running");
});