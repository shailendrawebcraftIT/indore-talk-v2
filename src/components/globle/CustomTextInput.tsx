// import React from 'react';
// import { StyleSheet } from 'react-native';
// import { TextInput as PaperTextInput } from 'react-native-paper';
// import { Colors } from '@constants/Colors';
// import { fontSize, Regular, screenWidth } from '@constants/Scaling';

// interface CustomTextInputProps {
//     label: string;
//     value: string;
//     onChangeText: (text: string) => void;
//     placeholder: string;
//     keyboardType?: string;
//     multiline?: boolean;
//     maxLength?: number;
// }

// const CustomTextInput: React.FC<CustomTextInputProps> = ({
//     label,
//     value,
//     onChangeText,
//     placeholder,
//     keyboardType,
//     multiline = false,
//     maxLength,
// }) => {
//     return (
//         <PaperTextInput
//             style={[styles.textInput, multiline ? styles.multiline : null]}
//             label={label}
//             value={value}
//             onChangeText={onChangeText}
//             placeholder={placeholder}
//             // @ts-ignore
//             keyboardType={keyboardType}
//             multiline={multiline}
//             maxLength={maxLength}
//             mode="outlined"
//             theme={{ colors: { primary: Colors.White } }}
//             placeholderTextColor={Colors.White}
//             textColor={Colors.White}
//             labelStyle={{ color: Colors.White }}
//         />
//     );
// };

// const styles = StyleSheet.create({
//     textInput: {
//         marginBottom: screenWidth * 0.04,
//         backgroundColor: Colors.Background,
//         color: Colors.White,
//         fontFamily: Regular,
//         fontSize: fontSize.h14,
//         height: screenWidth * 0.12
//     },
//     multiline: {
//         minHeight: screenWidth * 0.25,
//     },
// });

// export default CustomTextInput;

import React from 'react';
import { StyleSheet, TextInput, View, Text } from 'react-native';
import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth } from '@constants/Scaling';

interface CustomTextInputProps {
    required?: boolean;
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    keyboardType?: string;
    multiline?: boolean;
    maxLength?: number;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
    required = true,
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType,
    multiline = false,
    maxLength,
}) => {
    const isActive = !!value;

    return (
        <View style={styles.container}>
            <View style={styles.inputContainer}>
                <Text style={[styles.label, isActive && styles.labelActive]}>
                    {label}{required && <Text style={{ color: Colors.Primary, fontSize: fontSize.h16 }}> *</Text>}
                </Text>
                <TextInput
                    style={[styles.textInput, multiline && styles.multiline]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    // @ts-ignore
                    keyboardType={keyboardType}
                    multiline={multiline}
                    maxLength={maxLength}
                    placeholderTextColor={Colors.Black_60}
                    underlineColorAndroid="transparent"
                    accessibilityLabel={label}
                    accessibilityHint={`Enter your ${label.toLowerCase()}`}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // marginBottom: screenWidth * 0.05,
        // marginTop: 4
    },
    inputContainer: {
        borderWidth: 1,
        borderColor: Colors.Border,
        borderRadius: 5,
        backgroundColor: Colors.Background,
        paddingHorizontal: 10,
    },
    label: {
        position: 'absolute',
        left: screenWidth * 0.025,
        top: - screenWidth * 0.025,
        color: Colors.White,
        fontFamily: Regular,
        fontSize: fontSize.h12,
        backgroundColor: Colors.Background,
        paddingHorizontal: 5,
        opacity: 0.7
    },
    labelActive: {
        top: - screenWidth * 0.025,
        left: screenWidth * 0.025,
        fontSize: fontSize.h12,
        color: Colors.White,
        fontFamily: Regular,
        opacity: 0.7
    },
    textInput: {
        color: Colors.White,
        fontFamily: Regular,
        fontSize: fontSize.h14,
        paddingVertical: 6,
        marginTop: 8
    },
    multiline: {
        minHeight: screenWidth * 0.25,
        textAlignVertical: 'top'
    },
});

export default CustomTextInput;
