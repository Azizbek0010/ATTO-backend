let express = require("express")
let { body } = require("express-validator")
const authController = require("../Controllers/authController")
let router = express.Router()

router.post(
  "/register",
  body("email")
    .custom((value) => {
        const regex = /@gmail.com/
        if (!regex.test(value)) {
            throw new Error("Email not valid")
        }
        return true
    }),
  body("password").isLength({ min: 7 }).withMessage("Password too short"),
  body("fullName").notEmpty().withMessage("Full name required"),
  authController.register
)

router.post("/login", authController.login)
router.post("/face-login", authController.faceLogin)
router.post("/verify-pin", authController.verifyPin)
router.get("/me/:id", authController.getMe)




module.exports = router