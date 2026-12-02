
require("dotenv").config();

const { hashPassword } = require("../src/modules/auth/auth.helpers");

async function generateHash() {
    const password = "Admin@12345";

    const hash = await hashPassword(password);

    console.log("Password:", password);
    console.log("Bcrypt Hash:", hash);
}

generateHash();
