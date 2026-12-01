import LoginModal from '@components/globle/LoginModal';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { submitPollsThunk } from '@features/slice/submitPollSlice';
import useStorage from '@utils/useStorage';
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

const CustomPoll = ({ question, options, is_answered, pollId }: any) => {
  const { token, profile } = useStorage();
  const [votes, setVotes] = useState(Array(options?.length).fill(0));
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [option, setOption] = useState(null);
  const dispatch = useDispatch()
  const [updatedOptions, setUpdateUpdatedOptions] = useState(options)
  const [updatedIsAnswaered, setUpdatedIsAnswaered] = useState(is_answered)
  const { loading, submitPollsRes } = useSelector((state: any) => state?.submitPolls);
  const [localLoading, setLocalLoading] = useState(false);
  const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
  const toggleLoginModal = () => {
    setLoginModalVisible(!loginModalVisible);
  };

  useEffect(() => {
    if (submitPollsRes?.data?.length > 0) {
      if (submitPollsRes?.data[0]?.id === pollId) {
        setUpdateUpdatedOptions(submitPollsRes?.data[0]?.optionData)
        setUpdatedIsAnswaered(submitPollsRes?.data[0]?.is_answered)
      }
    }
  }, [submitPollsRes, pollId])


  const voteHandler = ({ index, item }: any) => {
    if (selectedIndex !== null) {
      const newVotes = [...votes];
      newVotes[selectedIndex] -= 1;
      newVotes[index] += 1;
      setVotes(newVotes);
    } else {
      const newVotes = [...votes];
      newVotes[index] += 1;
      setVotes(newVotes);
    }
    setSelectedIndex(index);
    setOption(item?.option)
  };

  const submitHandler = async () => {
    if (selectedIndex !== null) {
      setLocalLoading(true);
      const params = {
        user_id: profile?.id ?? 0,
        poll_id: pollId,
        option: option,
        login_type: profile?.social_provider?.login_type,
      }
      // @ts-ignore
      await dispatch(submitPollsThunk({ params }));
      setLocalLoading(false);

    }


  };

  const totalVotes = updatedOptions?.reduce((acc: any, curr: any) => acc + curr.count, 0);
  const getPercentage = (count: number) => {
    if (totalVotes === 0) return '0%';
    return `${((count / totalVotes) * 100).toFixed(2)}%`;
  };

  return (
    <>
      <View style={styles.pollContainer}>
        <Text style={styles.question}>{question}</Text>
        {updatedOptions?.map((item: any, index: any) => (
          <View key={index} style={styles.optionWrapper}>
            {updatedIsAnswaered === 1 ? (
              <View style={[styles.submittedContainer, {
                borderColor: item?.is_selected == 1 ? Colors.Primary : Colors.Border
              }]}>
                <View
                  // @ts-ignore
                  style={[styles.voteBar, { width: getPercentage(item.count) }]}
                />
                <View style={styles.optionRow}>
                  <View style={styles.optionTextContainer}>
                    <Text numberOfLines={1} style={styles.optionText}>{item?.option}</Text>
                  </View>
                  <Text style={styles.percentageText}>
                    {getPercentage(item?.count)}
                  </Text>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => voteHandler({ index, item })}
                style={[styles.optionContainer, {
                  borderColor: selectedIndex === index ? Colors.Primary : Colors.Border,
                }]}
              >
                <View style={styles.radioButton}>
                  <View style={[styles.outerCircle, selectedIndex === index && styles.innerCircle]} />
                  <View style={styles.optionTextContainer}>
                    <Text numberOfLines={2} style={styles.optionText}>{item?.option}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          </View>
        ))}


        {updatedIsAnswaered === 0 && (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.submitButton, {
              backgroundColor: option ? Colors.Primary : Colors.Background,
              borderColor: option ? Colors.Primary : Colors.Border
            }]}
            onPress={() => token ? submitHandler() : toggleLoginModal()}
            disabled={localLoading}
          >
            {localLoading ? <ActivityIndicator color={Colors.White} size={fontSize.h22} /> :
              <Text style={styles.submitText}>Submit</Text>
            }
          </TouchableOpacity>
        )}
      </View>
      {loginModalVisible &&
        <LoginModal
          modalVisible={loginModalVisible}
          onPress={toggleLoginModal}
        />}
    </>
  );
};

const styles = StyleSheet.create({
  pollContainer: {
    paddingVertical: screenWidth * 0.06,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.Border,
    width: '92%',
    alignSelf: 'center'
  },
  question: {
    fontSize: fontSize.h20,
    color: Colors.White,
    fontFamily: SemiBold,
    marginBottom: screenWidth * 0.02,
    textAlign: 'center',
  },
  optionWrapper: {
    marginVertical: screenWidth * 0.02,

  },
  submittedContainer: {
    width: '100%',
    borderWidth: 0.6,
    borderColor: Colors.Border,
    borderRadius: 4,
    // paddingVertical: screenWidth * 0.02,

  },
  voteBar: {
    backgroundColor: Colors.Primary,
    height: screenWidth * 0.09,
    position: 'absolute',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenWidth * 0.02,
    justifyContent: 'space-between',
    height: screenWidth * 0.09,
  },
  optionTextContainer: {
    width: '80%',
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.6,
    borderColor: Colors.Border,
    borderRadius: 4,
    paddingHorizontal: screenWidth * 0.02,
    paddingVertical: screenWidth * 0.02,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.03,
  },
  outerCircle: {
    width: screenWidth * 0.05,
    height: screenWidth * 0.05,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: Colors.White,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    backgroundColor: Colors.Primary,
  },
  optionText: {
    fontSize: fontSize.h14,
    color: Colors.White,
    fontFamily: Regular,
  },
  percentageText: {
    fontSize: fontSize.h14,
    color: Colors.White,
    marginLeft: 10,
  },
  submitButton: {
    width: '40%',
    height: screenWidth * 0.10,
    borderRadius: 4,
    alignSelf: 'center',
    marginVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.6,

  },
  submitText: {
    fontSize: fontSize.h16,
    fontFamily: Medium,
    color: Colors.White,
  },

  loaderContainer: {
    width: '40%',
    height: screenWidth * 0.10,
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    alignSelf: 'center',
    marginVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.6,
    borderColor: Colors.Border
  }
});

export default CustomPoll;


