const { validationResult } = require("express-validator")
const authService = require("../Service/auth.service")
const userModel = require("../Models/user.model")

class authController {
    async register(req, res, next) {
        let error = validationResult(req)

        if (!error.isEmpty()) {
            return res.status(400).json({ errors: error.array() })
        }
        const { email, password, fullName } = req.body

        try {
            let data = await authService.register(email, password, fullName)

            return res.status(201).json({
                message: "User registered",
                user: data.User,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken
            })

        } catch (error) {
            return res.status(400).json({ message: error.message })
        }
    }

    async login(req, res) {
        const { email, password } = req.body

        try {
            let data = await authService.login(email, password)
            return res.json({
                user: data.user,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken
            })
        } catch (error) {
            return res.status(400).json({ message: error.message })
        }


    }
}

module.exports = new authController()