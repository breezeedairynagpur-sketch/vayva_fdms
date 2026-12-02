require("dotenv").config();

const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("=================================");
    console.log("Node.js Backend Started");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Server: ${process.env.FRONTEND_URL}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log("=================================");
});