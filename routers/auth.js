const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path=require("path")
const User = require("../modals/user.js");
const Blog = require("../modals/Blog.js");
const verify = require("../middleware/authmiddleware");
const multer=require("multer")
const router = express.Router();
//multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// pages
router.get("/", (req, res) => {
  res.render("login");
});

router.get("/signup", (req, res) => {
  res.render("signup");
});

// dashboard (protected)
router.get("/dashboard", verify, async(req, res) => {
  const blogs=await Blog.find({userId:req.user.id})

  res.render("dashboard",{blogs});
});
//form
router.get("/form", verify, (req, res) => {
  res.render("form");
});

// signup
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ email, password: hashedPassword });

  res.redirect("/");
});

// login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.redirect("/");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.redirect("/");

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.cookie("token", token);
  res.redirect("/dashboard");
});
//form
router.post("/create-blog",verify,upload.single("image"),async(req,res)=>{
  const{title,description}=req.body;

  await Blog.create({
    title,
    description,
    image:req.file?req.file.filename:null,
     userId:req.user.id
  })
  res.redirect("/dashboard");
})

// like
router.post("/like/:id", verify, async (req, res) => {
  await Blog.findByIdAndUpdate(req.params.id, {
    $inc: { likes: 1 }
  });
  res.redirect("/dashboard");
});

// unlike
router.post("/unlike/:id", verify, async (req, res) => {
  await Blog.findByIdAndUpdate(req.params.id, {
    $inc: { likes: -1 }
  });
  res.redirect("/dashboard");
});
router.post("/delete/:id", verify, async (req, res) => {
  await Blog.findByIdAndDelete(req.params.id);
  res.redirect("/dashboard");
});
router.get("/edit/:id", verify, async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  res.render("edit", { blog });
});
router.post(
  "/update-blog/:id",
  verify,
  upload.single("image"),
  async (req, res) => {

    const { title, description } = req.body;

    const updateData = {
      title,
      description
    };

    // agar nayi image aayi ho
    if (req.file) {
      updateData.image = req.file.filename;
    }

    await Blog.findByIdAndUpdate(req.params.id, updateData);

    res.redirect("/dashboard");
  }
);

// logout
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
});
module.exports = router;
