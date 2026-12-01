import React, { useEffect, useCallback, useState } from 'react';
import { BackHandler, StyleSheet, TouchableOpacity, View } from 'react-native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import { Search } from '@assets/icons/svg';
import CategoryBar from '@navigation/CategoryBar';
import CategoryShimmer from '@components/globle/CategoryShimmer';
import { navigate } from '@utils/navigationUtils';
import axiosInstance from '@features/apiConfig';
import { useFocusEffect } from '@react-navigation/native';
import EmptyData from '@components/globle/EmptyData';
import { fontSize, Medium, screenWidth } from '@constants/Scaling';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';

interface Category {
  id: string;
  name: string;
}

const Explore: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number>(0);

  const handleBackButtonPress = useCallback(() => {
    BackHandler.exitApp();
    return true;
  }, []);

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackButtonPress);
      return () => backHandler.remove();
    }, [handleBackButtonPress])
  );

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    setStatus(1)
    try {
      const { data } = await axiosInstance.get('maincategories/1');
      if (!data || data?.length === 0) {
        setCategories([]);
        setError('No categories found.');
      } else {
        setCategories(data.data);
      }
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      const errorMessage = error?.response?.data?.message
        || 'Something went wrong while fetching categories.';
      setError(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [status]);

  const renderContent = () => {
    if (loading) return <CategoryShimmer />;
    if (error) {
      return (
        <View style={styles.errorContainer}>
          <CustomText style={styles.errorText}>{error}</CustomText>
          <TouchableOpacity onPress={fetchCategories} style={styles.retryButton}>
            <CustomText style={styles.retryButtonText}>Try Again</CustomText>
          </TouchableOpacity>
        </View>
      );
    }

    if (categories?.length === 0) {
      return (
        <>
          <EmptyData />
          <TouchableOpacity onPress={fetchCategories} style={styles.retryButton}>
            <CustomText style={styles.retryButtonText}>Try Again</CustomText>
          </TouchableOpacity>
        </>
      );
    }
    // @ts-ignore
    return <CategoryBar mainCategory='1' categories={categories} />;
  };

  return (
    <Wrapper>
      <CustomHeader
        title="Explore"
        right
        right1
        right2={false}
        rightIcon1={Search}
        rightIcon2={Search}
        onPressRight1={() => navigate('SearchScreen')}
        style={{
          height: screenWidth * 0.13,
        }}
      />
      {renderContent()}
    </Wrapper>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '50%',
    gap: screenWidth * 0.10,
    width: '92%',
    alignSelf: 'center'
  },
  errorText: {
    color: Colors.Primary,
    fontSize: fontSize.h16,
    fontFamily: Medium,
    width: '80%',
    textAlign: 'center',
    lineHeight: 22
  },
  retryButton: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.Black_80,
    width: '50%',
    alignSelf: 'center',
    paddingVertical: 10,
    borderRadius: 4,
  },
  retryButtonText: {
    fontSize: fontSize.h16,
    fontFamily: Medium,
  },
});

export default Explore;

