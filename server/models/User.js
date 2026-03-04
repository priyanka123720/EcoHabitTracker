const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  name: String,
  email: String,
  password: String,

  points: {
    type: Number,
    default: 0
  },

  streak: {
    type: Number,
    default: 0
  },

  lastLoginDate: {
    type: Date,
    default: null
  },

  avatar: {
    type: String,
    default: "🌿"
  },

  habits: [
    {
      title: String,
      completed: {
        type: Boolean,
        default: false
      }
    }
  ]
});

module.exports = mongoose.model("User", userSchema);
