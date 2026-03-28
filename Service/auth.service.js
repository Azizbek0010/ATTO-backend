const userModel = require("../Models/user.model")
const bcrypt = require("bcrypt")
const Token = require("../Models/token.model")
const jwt = require("jsonwebtoken")

class AuthService {


    generateTokens(payload) {
        const accessToken = jwt.sign(
            payload,
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: process.env.ACCESS_TOKEN_TIME }
        )

        const refreshToken = jwt.sign(
            payload,
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: process.env.REFRESH_TOKEN_TIME }
        )

        return { accessToken, refreshToken }

    }

    async saveToken(userId, refreshToken) {
        const tokenData = await Token.findOne({ user: userId })

        if (tokenData) {
            tokenData.refreshToken = refreshToken

            return tokenData.save()
        }

        const token = await Token.create({ user: userId, refreshToken })

        return token
    }


    async register(email, password, fullName, faceDescriptor, pinCode) {  // ✅ pinCode qo'shildi

        const existUser = await userModel.findOne({ email })
        if (existUser) throw new Error(`Bu email ${email} allaqachon mavjud`)
    
        let hashPassword = await bcrypt.hash(password, 10)
        let hashPin = await bcrypt.hash(String(pinCode), 10)  // ✅ PIN hash qilinadi
    
        let User = await userModel.create({
            email,
            fullName,
            password: hashPassword,
            faceDescriptor,
            pinCode: hashPin  // ✅ saqlanadi
        })
    
        const tokens = this.generateTokens({ id: User._id })
        await this.saveToken(User._id, tokens.refreshToken)
    
        return { User, ...tokens }
    }

    async login(email, password) {
        const user = await userModel.findOne({ email })

        if (!user) {
            throw new Error("User topil madi")
        }

        const isPassword = await bcrypt.compare(password, user.password)

        if (!isPassword) {
            throw new Error("Password notogri")
        }

        const tokens = this.generateTokens({ id: user._id })
        await this.saveToken(user._id, tokens.refreshToken)

        return {
            user,
            ...tokens
        }
    }
}

module.exports = new AuthService()