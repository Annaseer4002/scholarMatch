const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("../config/database.js");
const Scholarship = require("../models/Scholarship.js");
const scholarshipsData = require("./scholarshipsData.js");

// const seedScholarships = async () => {
//   try {
//     await connectDB();

//     // Clear existing scholarship records to prevent duplication
//     await Scholarship.deleteMany();
//     console.log("Existing scholarships cleared.");

//     // Insert seed scholarship records
//     const createdScholarships = await Scholarship.insertMany(scholarships);
//     console.log(
//       `Successfully inserted ${createdScholarships.length} scholarships into the database.`
//     );

//     process.exit(0);
//   } catch (error) {
//     console.error(`Error seeding scholarships: ${error.message}`);
//     process.exit(1);
//   }
// };

const seedScholarships = async () => {
  try {
    console.log("Imported scholarships type:", typeof scholarshipsData);
    console.log("Is array:", Array.isArray(scholarshipsData));
    console.log("Number of records:", scholarshipsData.length);

    console.log(
      "First scholarship:",
      JSON.stringify(scholarshipsData[0], null, 2)
    );

    await connectDB();

    await Scholarship.deleteMany();
    console.log("Existing scholarships cleared.");

    const createdScholarships = await Scholarship.insertMany(scholarshipsData);

    console.log(
      `Successfully inserted ${createdScholarships.length} scholarships into the database.`
    );

    process.exit(0);
  } catch (error) {
    console.error("Error seeding scholarships:", error.message);
    process.exit(1);
  }
};
seedScholarships();

module.exports = seedScholarships;