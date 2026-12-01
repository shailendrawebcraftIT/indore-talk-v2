import React, { useState, memo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth } from '@constants/Scaling';
import CommentSheet from '@components/explore/CommentSheet';
import useStorage from '@utils/useStorage';
import LoginModal from '@components/globle/LoginModal';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Chat } from '@assets/icons/svg';

interface CustomCommentProps {
    item: any
}

const CustomComment: React.FC<CustomCommentProps> = ({ item }) => {
    const [isModalVisible, setModalVisible] = useState<boolean>(false);
    const { token, profile } = useStorage();
    const openModal = () => setModalVisible(true);
    const closeModal = () => setModalVisible(false);
    const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
    const toggleLoginModal = () => {
        setLoginModalVisible(!loginModalVisible);
    };

    return (
        <View>
            <TouchableOpacity activeOpacity={0.7}
                onPress={() => token ? openModal() : toggleLoginModal()}
                style={styles.container}
            >
                <SvgXml
                    xml={handleSvgIcon({ iconColor: Colors.White, iconName: Chat })}
                    width={screenWidth * 0.055}
                    height={screenWidth * 0.055}
                />
                <CustomText style={styles.textStyle}>
                    {item?.postcomments_count}
                </CustomText>
            </TouchableOpacity>
            {isModalVisible &&
                <CommentSheet
                    isVisible={isModalVisible}
                    onClose={closeModal}
                    item={item}
                />
            }
            {loginModalVisible &&
                <LoginModal
                    modalVisible={loginModalVisible}
                    onPress={toggleLoginModal}
                />}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    textStyle: {
        color: Colors.White,
        fontSize: fontSize.h12,
        fontFamily: Medium,
    },
});

export default memo(CustomComment);
