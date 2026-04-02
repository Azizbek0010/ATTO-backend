const mongoose = require("mongoose")

function generateCardNumber() {
    let card = "2010";
    for (let i = 0; i < 11; i++) {
        card += Math.floor(Math.random() * 10)
    }

    let sum = 0
    let shouldDouble = true

    for (let i = card.length - 1; i >= 0; i--) {
        let digit = parseInt(card[i])

        if (shouldDouble) {
            digit *= 2
            if (digit > 9) digit -= 9
        }

        sum += digit
        shouldDouble = !shouldDouble
    }

    const checkDigit = (10 - (sum % 10)) % 10

    return card + checkDigit
}

function generateExpiryDate() {
    const now = new Date()
    now.setFullYear(now.getFullYear() + 5)

    const month = String(now.getMonth() + 1).padStart(2, "0")
    const year = String(now.getFullYear()).slice(-2)

    return `${month}/${year}`
}

const UserSchema = new mongoose.Schema(
    {
        email: { type: String, required: true, unique: true },
        fullName: { type: String, required: true },
        password: { type: String, required: true },
        faceDescriptor: { type: [Number] },
        pinCode: { type: String, required: true },

        balance: { type: Number, default: 0 },

        cardNumber: {
            type: String,
            default: generateCardNumber,
            unique: true
        },

        expiryDate: {
            type: String,
            default: generateExpiryDate
        }
    },
    { timestamps: true }
)


module.exports = mongoose.model("User", UserSchema)