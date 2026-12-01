import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TextInput,
    FlatList,
    TouchableOpacity,
    Platform,
    Keyboard,
    KeyboardAvoidingView,
    ScrollView
} from 'react-native';
import Modal from 'react-native-modal';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { Bold, fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { getTimeAgo, handleSvgIcon, showSessionExpireAlert } from '@utils/globle';
import useStorage from '@utils/useStorage';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { About, Comment, Send } from '@assets/icons/svg';
import { addCommentThunk } from '@features/slice/addCommentSlice';
import { useDispatch } from 'react-redux';
import axiosInstance from '@features/apiConfig';

const { height: screenHeight } = Dimensions.get('window');

const CommentSheet = ({ isVisible, onClose, item }: any) => {
    const [text, setText] = useState('');
    const { profile } = useStorage();
    const [commentData, setCommentData] = useState([]);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const inputRef = useRef<TextInput>(null);

    const fetchComment = async (item: any) => {
        setLoading(true);
        try {
            const params = {
                post_id: item?.id,
                user_id: profile?.id,
                maincategory_id: item?.maincategory_id ?? '1'
            };
            // console.log(params, 'params')
            const response = await axiosInstance.post('comment', params);
            // console.log(response?.data, 'response')
            setCommentData(response?.data?.data?.reverse() || []);
        } catch (error) {
            console.error('Failed to fetch comments:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isVisible) {
            fetchComment(item);
        }
    }, [isVisible, item?.id, profile]);

    const handleAddComment = async (item: any) => {
        if (text?.trim()) {
            const params = {
                post_id: item?.id,
                user_id: profile?.id,
                maincategory_id: item?.maincategory_id ?? '1',
                comment_message: text,
                status: 1,
                login_type: profile?.social_provider?.login_type,
            };
            try {
                // @ts-ignore
                const response = await dispatch(addCommentThunk({ params }));
                // @ts-ignore
                if (response?.payload?.status === 'success') {
                    fetchComment(item);
                    setText('');
                    Keyboard.dismiss();
                    return;
                } else {
                    showSessionExpireAlert();
                }
            } catch (error) {
                /* console.log('Failed to add comment:', error); */
            }
        }
    };

    const renderComment = ({ item }: any) => {
        return (
            <View style={styles.commentContainer}>
                <View style={styles.commentHeader}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.initialText}>{item?.user?.name ? item?.user?.name?.charAt(0) : 'U'}</Text>
                    </View>
                    <Text numberOfLines={1} style={styles.userName}>{item?.user?.name || 'User'}</Text>
                    <View style={styles.timestampContainer}>
                        <Text style={styles.timestamp}>{getTimeAgo(item?.created_at)}</Text>
                        <SvgXml
                            xml={handleSvgIcon({ iconColor: Colors.Disabled, iconName: About })}
                            width={screenWidth * 0.04}
                            height={screenWidth * 0.04}
                        />
                    </View>
                </View>
                <Text style={styles.commentText}>{item?.comment_message}</Text>
            </View>
        );
    };

    const ListEmptyComponent = useMemo(() => (
        <View style={styles.centeredContent}>
            <SvgXml
                xml={handleSvgIcon({ iconName: Comment, iconStroke: Colors.White })}
                width={80}
                height={80}
            />
            <CustomText style={styles.noCommentText}>
                No Comment yet!
            </CustomText>
            <CustomText style={styles.beFirstToCommentText}>
                Be the first to comment.
            </CustomText>
        </View>
    ), []);

    return (
        <Modal
            // @ts-ignore
            transparent
            visible={isVisible}
            animationType="slide"
            onRequestClose={onClose}
            onBackdropPress={onClose}
            onBackButtonPress={onClose}
        >
            <KeyboardAvoidingView style={styles.modalContent} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <View style={{ flex: 1, backgroundColor: Colors.Background }}>
                    <View style={styles.dragIndicator} />
                    {loading ? (
                        <View style={styles.shimmerContainer}>
                            <ShimmerPlaceholder
                                style={styles.shimmerIcon}
                                LinearGradient={LinearGradient}
                                shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                            />
                            <View style={{ flex: 1 }}>
                                <ShimmerPlaceholder
                                    style={styles.shimmerText}
                                    LinearGradient={LinearGradient}
                                    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                                />
                                <ShimmerPlaceholder
                                    style={styles.shimmerTimestamp}
                                    LinearGradient={LinearGradient}
                                    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                                />
                            </View>
                        </View>
                    ) : (
                        <FlatList
                            data={commentData}
                            renderItem={renderComment}
                            ListEmptyComponent={ListEmptyComponent}
                            // @ts-ignore
                            keyExtractor={(item, index) => item?.id ? item?.id.toString() : index.toString()}
                            showsVerticalScrollIndicator={false}
                        />
                    )}

                    <View style={styles.inputSection}>
                        <View style={styles.iconContainer}>
                            <Text style={styles.initialText}>{profile?.display_name?.charAt(0) ?? 'U'}</Text>
                        </View>
                        <TextInput
                            ref={inputRef}
                            placeholder='Type your comment here'
                            style={styles.inputContainer}
                            placeholderTextColor={Colors.Black_60}
                            multiline
                            onChangeText={(text) => setText(text)}
                            value={text}
                            keyboardType='default'
                        />
                        <TouchableOpacity
                            disabled={text?.length === 0}
                            activeOpacity={0.7}
                            onPress={() => handleAddComment(item)}
                            style={[styles.sendButton, { backgroundColor: text?.length > 0 ? Colors.Primary : Colors.Black_60 }]}
                        >
                            <SvgXml
                                xml={handleSvgIcon({ iconColor: Colors.White, iconName: Send, iconStroke: Colors.White })}
                                width={screenWidth * 0.045}
                                height={screenWidth * 0.045}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContent: {
        borderTopLeftRadius: fontSize.h20,
        borderTopRightRadius: fontSize.h20,
        maxHeight: '90%',
        width: screenWidth,
        alignSelf: 'center',
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? -20 : -20,
    },
    dragIndicator: {
        width: '20%',
        height: 5,
        backgroundColor: Colors.Black_80,
        marginVertical: 20,
        alignSelf: 'center',
        borderRadius: 100,
    },
    commentContainer: {
        width: '90%',
        alignSelf: 'center',
        paddingVertical: screenWidth * 0.04,
    },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    iconContainer: {
        backgroundColor: Colors.Disabled,
        borderRadius: 100,
        width: screenWidth * 0.08,
        height: screenWidth * 0.08,
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialText: {
        fontSize: fontSize.h16,
        fontFamily: Bold,
        color: Colors.White,
        textTransform: 'capitalize',
    },
    userName: {
        fontSize: fontSize.h16,
        fontFamily: Medium,
        color: Colors.White,
        textTransform: 'capitalize',
        width: '45%',
    },
    timestampContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        width: '40%',
    },
    timestamp: {
        fontSize: fontSize.h13,
        fontFamily: Regular,
        color: Colors.Text,
        marginRight: 10,
    },
    commentText: {
        fontSize: fontSize.h14,
        fontFamily: Regular,
        color: Colors.White,
        marginTop: screenWidth * 0.03,
    },
    centeredContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: screenWidth * 0.08,
        gap: 10,
    },
    noCommentText: {
        color: Colors.Disabled,
        fontFamily: SemiBold,
        fontSize: fontSize.h20,
    },
    beFirstToCommentText: {
        color: Colors.Disabled,
        fontFamily: Regular,
        fontSize: fontSize.h14,
    },
    inputSection: {
        padding: screenWidth * 0.04,
        paddingBottom: Platform.OS === 'android' ? screenWidth * 0.04 : screenHeight > 800 ? screenWidth * 0.08 : screenWidth * 0.04,
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: Colors.Border,
    },
    inputContainer: {
        padding: 0,
        paddingHorizontal: 10,
        fontSize: fontSize.h14,
        color: Colors.White,
        flex: 1,
        borderRadius: 4,
        fontFamily: Regular,
        maxHeight: screenWidth * 0.30,
    },
    sendButton: {
        backgroundColor: Colors.Primary,
        borderRadius: 100,
        width: screenWidth * 0.08,
        height: screenWidth * 0.08,
        justifyContent: 'center',
        alignItems: 'center',
    },
    shimmerContainer: {
        flexDirection: 'row',
        paddingVertical: 24,
        paddingHorizontal: 12,
        alignItems: 'center',
    },
    shimmerIcon: {
        width: screenWidth * 0.10,
        height: screenWidth * 0.10,
        borderRadius: 20,
        marginRight: screenWidth * 0.04,
    },
    shimmerText: {
        height: screenWidth * 0.04,
        width: '30%',
        marginBottom: 5,
    },
    shimmerTimestamp: {
        height: screenWidth * 0.04,
        width: '92%',
    },
});

export default React.memo(CommentSheet);


