const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("../config/database.js");
const Provider = require("../models/Provider.js");
const providersData = require("./providerData.js");

const seedProviders = async () => {
  try {
    await connectDB();

    await Provider.deleteMany();
    console.log("Existing providers cleared.");

    const createdProviders = await Provider.insertMany(providersData);
    console.log(`Successfully inserted ${createdProviders.length} providers into the database.`);

    process.exit(0);
  } catch (error) {
    console.error("Error seeding providers:", error.message);
    process.exit(1);
  }
};

seedProviders();

module.exports = seedProviders;
