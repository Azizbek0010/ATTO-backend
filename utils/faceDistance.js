function faceDistance(desc1, desc2) {

    if (!desc1 || !desc2) {
        return 999
    }

    let sum = 0

    for (let i = 0; i < desc1.length; i++) {
        sum += (desc1[i] - desc2[i]) ** 2
    }

    return Math.sqrt(sum)

}

module.exports = faceDistance