const mongoose=require("mongoose");

const blogSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String
    },
    image:{
        type:String
    },
     userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
     },
     likes: {
    type: Number,
    default: 0
  },
  }, { timestamps: true });


  module.exports=mongoose.model("Blog",blogSchema)