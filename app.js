const express = require("express");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
app.use(express.json());

app.use("/orders", orderRoutes);

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({ error: "Invalid JSON payload" });
    }

    return res.status(error.statusCode || 500).json({
        error: error.message || "Internal Server Error"
    });
});

if (require.main === module) {
    app.listen(3000, () => {
        console.log("server running");
    });
}

module.exports = app;