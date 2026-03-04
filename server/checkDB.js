const mongoose = require("mongoose");
const User = require("./models/User");

const checkDB = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/ecotrack");
    console.log("✅ MongoDB Connected Successfully\n");

    const users = await User.find();
    console.log(`📊 Total users in database: ${users.length}\n`);

    if (users.length > 0) {
      console.log("📋 Users found:");
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Points: ${user.points}`);
        console.log(`   ID: ${user._id}`);
      });
    } else {
      console.log("❌ No users found in database yet.");
      console.log("   Try registering a new user in the app first.");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

checkDB();
