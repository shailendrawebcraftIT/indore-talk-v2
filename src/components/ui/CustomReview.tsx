import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Text, ActivityIndicator } from 'react-native';
import Modal from 'react-native-modal';
import { TextInput } from 'react-native-paper';
import CustomButton from '@components/globle/CustomButton';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth } from '@constants/Scaling';
import axios from 'axios';
import axiosInstance, { API_URL } from '@features/apiConfig';
import useStorage from '@utils/useStorage';
import Toast from 'react-native-toast-message';

interface CustomReviewProps {
    visible: boolean;
    onClose: () => void;
    item: any
}

const CustomReview: React.FC<CustomReviewProps> =
    ({ visible, onClose, item }) => {
        const { profile, token, name } = useStorage();
        const [rating, setRating] = useState<number>(1);
        const [heading, setHeading] = useState<string>('');
        const [review, setReview] = useState<string>('');
        const [headingError, setHeadingError] = useState<string>('');
        const [reviewError, setReviewError] = useState<string>('');
        const [loading, setLoading] = useState<boolean>(false);

        const handleStarPress = (index: number) => {
            setRating(index + 1);
        };
        const handleSubmit = async () => {
            if (heading.trim().length == 0) {
                setHeadingError('Please add heading');
                return;
            } else {
                setHeadingError('');
            }

            if (review.trim().length == 0) {
                setReviewError('Please add review');
                return;
            } else {
                setReviewError('');
            }
            setLoading(true);
            const validateFields = () => {
                const isNameEmpty = !name || name.trim() === '';
                if (isNameEmpty) {
                    return 'Please complete your profile before submit Review';
                }
            };
            const validationError = validateFields();
            if (validationError) {
                Toast.show({
                    type: 'normalToast',
                    props: { msg: validationError },
                });
                setLoading(false);
                return;
            }
            try {
                const params = {
                    user_id: profile?.id,
                    login_type: profile?.social_provider?.login_type,
                    name: name,
                    business_id: item?.id,
                    is_active: item?.is_active,
                    rating: rating,
                    title: heading,
                    review: review,
                }

                const response: any = await axiosInstance.post('listing/rating-review', params);
                if (response?.data?.status === 'success') {
                    Toast.show({
                        type: 'successToast',
                        props: {
                            msg: 'Review Successfully Added'
                        }
                    })
                    onClose();
                    setHeading('')
                    setReview('')
                }
            } catch (error: any) {

                Toast.show({
                    type: 'warningToast',
                    props: {
                        msg: 'This user already given the review'
                    }
                })
                onClose();

            } finally {
                setLoading(false);
            }
        };


        return (
            <Modal
                // @ts-ignore
                transparent
                isVisible={visible}
                onBackdropPress={onClose}
                onBackButtonPress={onClose}
                animationType="slide"
            >
                <View style={styles.modalContainer}>
                    <CustomText style={styles.title}>
                        Share your experience
                    </CustomText>

                    <View style={{ width: '100%' }}>
                        <View style={styles.starsContainer}>
                            {[...Array(5)].map((_, index) => (
                                <Pressable
                                    key={index}
                                    onPress={() => handleStarPress(index)}
                                    style={styles.starContainer}
                                >
                                    <Text style={index < rating ? styles.starFilled : styles.star}>
                                        ★
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        <TextInput
                            mode="outlined"
                            label="Heading"
                            placeholder="Write your heading"
                            style={styles.textInput}
                            textColor={Colors.White}
                            placeholderTextColor={Colors.Placeholder}
                            outlineStyle={styles.outlineStyle}
                            theme={{ colors: { primary: Colors.White } }}
                            value={heading}
                            onChangeText={setHeading}
                        />
                        <CustomText style={styles.errorText}>{heading?.length > 0 ? '' : headingError}</CustomText>

                        <TextInput
                            mode="outlined"
                            label="Review"
                            placeholder="Write your Review"
                            style={[styles.textInput, {
                                maxHeight: screenWidth / 4,
                                marginTop: screenWidth * 0.03
                            }]}
                            textColor={Colors.White}
                            placeholderTextColor={Colors.Placeholder}
                            outlineStyle={styles.outlineStyle}
                            theme={{ colors: { primary: Colors.White } }}
                            value={review}
                            onChangeText={setReview}
                            multiline
                        />
                        <CustomText style={styles.errorText}>{review?.length > 0 ? '' : reviewError}</CustomText>
                        {loading ?
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator color={Colors.White} size={fontSize.h22} />
                            </View>
                            :
                            <CustomButton
                                style={styles.submitButton}
                                title={"Submit"}
                                textStyle={styles.buttonText}
                                onPress={handleSubmit}
                            />
                        }

                    </View>
                </View>
            </Modal>
        );
    };

const styles = StyleSheet.create({
    modalContainer: {
        width: '100%',
        padding: screenWidth * 0.05,
        backgroundColor: Colors.Background,
        borderRadius: 12,
        alignItems: 'center',
        paddingVertical: screenWidth * 0.07,
        borderWidth: 0.6,
        borderColor: Colors.Border
    },
    title: {
        fontSize: fontSize.h16,
        fontFamily: Medium,
    },
    starsContainer: {
        flexDirection: 'row',
        marginBottom: screenWidth * 0.04,
        alignSelf: 'center',
        marginVertical: screenWidth * 0.04,
        gap: 10
    },
    starContainer: {
        marginHorizontal: 2,
    },
    star: {
        fontSize: fontSize.h36,
        color: Colors.Disabled,
    },
    starFilled: {
        fontSize: fontSize.h36,
        color: Colors.Yellow,
    },
    textInput: {
        backgroundColor: Colors.Background,
        maxHeight: screenWidth * 0.14,
        marginTop: screenWidth * 0.01,
    },
    outlineStyle: {
        borderColor: Colors.Border,
        borderWidth: 2,
        borderRadius: 4,
    },
    submitButton: {
        backgroundColor: Colors.Primary,
        borderRadius: 4,
        height: screenWidth * 0.10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10
    },
    buttonText: {
        fontSize: fontSize.h16,
        fontFamily: Medium,
    },
    errorText: {
        fontSize: fontSize.h10,
        color: Colors.Primary,
        marginTop: 10
    },
    loadingContainer: {
        backgroundColor: Colors.Primary,
        borderRadius: 4,
        height: screenWidth * 0.10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10
    },
});

export default CustomReview;
