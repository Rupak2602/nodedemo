// ===== IMPORTS =====
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const multer = require("multer")
const path = require("path")

// ===== APP INIT =====
const app = express()
app.use(cors())
app.use(express.json())

// ===== STATIC PDF FOLDER =====
app.use("/uploads", express.static(path.join(__dirname, "uploads")))


// ===== MONGODB CONNECT =====
mongoose.connect("mongodb://127.0.0.1:27017/basicdb")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err))

// ===== SCHEMA =====
const NoteSchema = new mongoose.Schema({
  className: String,
  subject: String,
  content: String,
  pdf: String
})

const Note = mongoose.model("Note", NoteSchema)

// ===== MULTER SETUP =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads")
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({ storage })

// ===== SAVE NOTE (PDF UPLOAD) =====
app.post("/save", upload.single("pdf"), async (req, res) => {
  try {
    const note = new Note({
      className: req.body.className,
      subject: req.body.subject,
      content: req.body.content,
      pdf: req.file ? req.file.filename : null
    })

    await note.save()
    res.json({ message: "Note Saved" })
  } catch (err) {
    res.status(500).json({ error: "Save failed" })
  }
})

// ===== GET NOTES =====
app.get("/notes", async (req, res) => {
  const { className, subject } = req.query
  const notes = await Note.find({ className, subject })
  res.json(notes)
})

// ===== DELETE NOTE =====
app.delete("/notes/:id", async (req, res) => {
  await Note.findByIdAndDelete(req.params.id)
  res.json({ message: "Deleted" })
})

// ===== SERVER START =====
app.listen(5002, () => {
  console.log("Server running on http://localhost:5002")
})

