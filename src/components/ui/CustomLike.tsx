import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import useStorage from '@utils/useStorage';
import { likeThunk } from '@features/slice/likeSlice';
import LoginModal from '@components/globle/LoginModal';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Like } from '@assets/icons/svg';

interface CustomLikeProps {
  item?: any;
  defaultCount?: any;
}

const CustomLike: React.FC<CustomLikeProps> = ({ item, defaultCount }) => {
  const { token, profile } = useStorage();
  const dispatch = useDispatch();
  const { likeRes } = useSelector((state: any) => state?.like);
  const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
  const toggleLoginModal = () => {
    setLoginModalVisible(!loginModalVisible);
  };
  const [liked, setLiked] = useState<boolean>(item?.like == 1);
  const [likeCount, setLikeCount] = useState<number>(item?.like_count);

  /* console.log(item,'item') */
  useEffect(() => {
    setLikeCount(item?.like_count);
    setLiked(item?.like == 1);
  }, [item]);

  useEffect(() => {
    if (likeRes?.data?.id === item?.id) {
      setLikeCount(likeRes?.data?.like_count);
      setLiked(likeRes?.data?.like == 1);
    }
  }, [likeRes, item]);

  const handleLike = async () => {
    if (!token || !profile) return;
    const params = {
      post_id: item.id,
      user_id: profile?.id,
      maincategory_id: item.maincategory_id,
      activity_type: 'like',
      login_type: profile?.social_provider?.login_type,
    };
    // @ts-ignore
   await dispatch(likeThunk({ params }));
  };

  const formatNumber = () => {
    const newCount = defaultCount ? defaultCount + likeCount : likeCount;
    if (newCount >= 1000) {
      const formattedCount = (newCount / 1000).toFixed(1) + 'k';
      return formattedCount;
    }

    return newCount ? newCount.toString() : 0;
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => (token ? handleLike() : toggleLoginModal())}
        style={styles.container}
      >
        <SvgXml
          xml={handleSvgIcon({
            iconColor: liked ? Colors.Primary : Colors.White,
            iconName: Like,
          })}
          width={screenWidth * 0.055}
          height={screenWidth * 0.055}
        />
        <CustomText style={styles.textStyle}>{formatNumber()}</CustomText>
      </TouchableOpacity>
      {loginModalVisible && (
        <LoginModal
          modalVisible={loginModalVisible}
          onPress={toggleLoginModal}
        />
      )}
    </>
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

export default CustomLike;
