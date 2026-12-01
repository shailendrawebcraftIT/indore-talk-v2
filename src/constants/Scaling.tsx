import { Dimensions } from "react-native";
const screenWidth = Dimensions.get('screen').width
const screenHeight = Dimensions.get('screen').height
const smallestDimension = Math.min(screenWidth, screenHeight)

const fontSize = {
    h8: smallestDimension / 53,
    h9: smallestDimension / 48,
    h10: smallestDimension / 43,
    h11: smallestDimension / 39,
    h12: smallestDimension / 35,
    h13: smallestDimension / 33,
    h14: smallestDimension / 31,
    h15: smallestDimension / 29,
    h16: smallestDimension / 27,
    h17: smallestDimension / 25,
    h18: smallestDimension / 23,
    h20: smallestDimension / 21,
    h22: smallestDimension / 19,
    h24: smallestDimension / 18,
    h26: smallestDimension / 16.5,
    h28: smallestDimension / 15.5,
    h30: smallestDimension / 14.5,
    h32: smallestDimension / 13.5,
    h34: smallestDimension / 12.5,
    h36: smallestDimension / 11.5,
    h46: smallestDimension / 6.5,
}

const Regular = "Poppins-Regular"
const Medium = "Poppins-Medium"
const SemiBold = "Poppins-SemiBold"
const Bold = "Poppins-Bold"
const ExtraBold = "Poppins-ExtraBold"
const Light = "Poppins-Light"



export {
    screenWidth,
    screenHeight,
    fontSize,
    Regular,
    Medium,
    SemiBold,
    Bold,
    ExtraBold,
    Light
}

