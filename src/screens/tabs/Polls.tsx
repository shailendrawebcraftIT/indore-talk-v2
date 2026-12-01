import React, {useEffect, useState} from 'react';
import {
  BackHandler,
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import {Colors} from '@constants/Colors';
import CustomPoll from '@components/ui/CustomPoll';
import useStorage from '@utils/useStorage';
import {navigate} from '@utils/navigationUtils';
import EmptyData from '@components/globle/EmptyData';
import {fontSize, Medium, screenWidth} from '@constants/Scaling';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import axiosInstance from '@features/apiConfig';
import CustomText from '@components/globle/CustomText';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Polls: React.FC = () => {
  const {token, profile} = useStorage();
  const [refreshing, setRefreshing] = useState(false);
  const [polls, setPolls] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const backAction = () => {
      navigate('Explore');
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  const fetchPolls = async () => {
    setLoading(true);
    setError(null);
    setRefreshing(true);
    const profile: any = await AsyncStorage.getItem('profile');
    const params = JSON.stringify({
      user_id: JSON.parse(profile)?.id || 0,
    });
    /* console.log(params, 'params'); */
    try {
      const response = await axiosInstance.post('listpolls', params);
      const data = response?.data?.data;

      if (!data || data?.length === 0) {
        setPolls([]);
        setError('No polls available.');
      } else {
        setPolls(data);
      }
    } catch (error: any) {
      console.error('Error fetching polls:', error);
      setError('Something went wrong while fetching polls.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      fetchPolls();
    }, 500);
  }, [token]);

  const renderPoll = ({item}: {item: any}) => (
    <CustomPoll
      key={item?.id}
      question={item?.question}
      options={item?.optionData}
      is_answered={item?.is_answered}
      pollId={item?.id}
      poll={item}
    />
  );

  const renderContent = () => {
    if (loading) return <CustomSkeleton />;

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <CustomText style={styles.errorText}>{error}</CustomText>
          <TouchableOpacity onPress={fetchPolls} style={styles.retryButton}>
            <CustomText style={styles.retryButtonText}>Try Again</CustomText>
          </TouchableOpacity>
        </View>
      );
    }

    if (polls?.length === 0) {
      return (
        <>
          <EmptyData />
          <TouchableOpacity onPress={fetchPolls} style={styles.retryButton}>
            <CustomText style={styles.retryButtonText}>Try Again</CustomText>
          </TouchableOpacity>
        </>
      );
    }

    return (
      <FlatList
        data={polls}
        renderItem={renderPoll}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{paddingBottom: 60}}
        refreshing={refreshing}
        showsVerticalScrollIndicator={false}
        onRefresh={fetchPolls}
        ListEmptyComponent={
          <View style={{marginTop: screenWidth * 0.7}}>
            <EmptyData />
          </View>
        }
      />
    );
  };

  return (
    <Wrapper>
      <View>
        <CustomHeader
          title="Polls"
          left={true}
          onBack={() => navigate('Explore')}
          style={{
            height: screenWidth * 0.13,
          }}
        />
        {renderContent()}
      </View>
    </Wrapper>
  );
};

export default Polls;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '65%',
    gap: screenWidth * 0.1,
    width: '92%',
    alignSelf: 'center',
  },
  errorText: {
    color: Colors.Primary,
    fontSize: fontSize.h16,
    fontFamily: Medium,
    width: '80%',
    textAlign: 'center',
    lineHeight: 22,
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
