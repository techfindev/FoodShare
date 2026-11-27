const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
    {
    title: {
        type: String,
        required: true,
        trim: true
    },

    quantity:{
        type: Number,
        required : true,
        min: 1
    },

    location: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    imageUrl: {
        type: String,
        default: "",
        maxlength: 1400000,
        validate: {
            validator: (value) => !value || /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value),
            message: "Food image must be a valid JPEG image."
        }
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    status: {
        type: String,
        enum: ["available", "requested", "picked_up"],
        default: "available"
    }
},
    {
    timestamps: true
});


module.exports = mongoose.model("Food", foodSchema);