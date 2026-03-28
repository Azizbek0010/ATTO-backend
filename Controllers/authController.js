const { validationResult } = require("express-validator")
const authService = require("../Service/auth.service")
const userModel = require("../Models/user.model")
const faceDistance = require("../utils/faceDistance")
const bcrypt = require("bcrypt")

class authController {

    async getMe(req, res) {
        try {
            const user = await userModel.findById(req.params.id).select("-password -pinCode -faceDescriptor")
            if (!user) return res.status(404).json({ message: "User topilmadi" })
            return res.json(user)
        } catch (error) {
            return res.status(500).json({ message: error.message })
        }
    }   

    async register(req, res, next) {
        let error = validationResult(req)
        if (!error.isEmpty()) {
            return res.status(400).json({ errors: error.array() })
        }

        const { email, password, fullName, faceDescriptor, pinCode } = req.body

        if (!pinCode || String(pinCode).length !== 4) {
            return res.status(400).json({ message: "PIN 4 raqamli bo'lishi kerak" })
        }

        try {
            let data = await authService.register(email, password, fullName, faceDescriptor, pinCode)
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

    async faceLogin(req, res) {
        try {
            const { faceDescriptor, userId } = req.body

            if (!faceDescriptor || faceDescriptor.length === 0) {
                return res.status(400).json({ message: "faceDescriptor yuborilmadi" })
            }
            if (!userId) {
                return res.status(400).json({ message: "userId yuborilmadi" })
            }

            const user = await userModel.findById(userId)

            if (!user || !user.faceDescriptor || user.faceDescriptor.length === 0) {
                return res.status(404).json({ message: "User topilmadi" })
            }

            const distance = faceDistance(user.faceDescriptor, faceDescriptor)

            if (distance < 0.45) {
                const tokens = authService.generateTokens({ id: user._id })
                await authService.saveToken(user._id, tokens.refreshToken)
                return res.json({
                    user,
                    accessToken: tokens.accessToken,
                    refreshToken: tokens.refreshToken
                })
            }

            return res.status(401).json({ message: "Yuz tanilmadi" })

        } catch (error) {
            return res.status(500).json({ message: error.message })
        }
    }

    async verifyPin(req, res) {
        try {
            const { userId, pinCode } = req.body

            if (!userId || !pinCode) {
                return res.status(400).json({ message: "userId va pinCode kerak" })
            }

            const user = await userModel.findById(userId)

            if (!user) {
                return res.status(404).json({ message: "User topilmadi" })
            }

            if (!user.pinCode) {
                return res.status(400).json({ message: "PIN topilmadi, qayta ro'yxatdan o'ting" })
            }

            const isPin = await bcrypt.compare(String(pinCode), user.pinCode)

            if (!isPin) {
                return res.status(401).json({ message: "PIN noto'g'ri" })
            }

            const tokens = authService.generateTokens({ id: user._id })
            await authService.saveToken(user._id, tokens.refreshToken)

            return res.json({
                user,
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            })

        } catch (error) {
            console.log("verifyPin xato:", error.message)
            return res.status(500).json({ message: error.message })
        }
    }
}

module.exports = new authController()