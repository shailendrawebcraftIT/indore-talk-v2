import { BackHandler, StyleSheet, TextInput, FlatList, TouchableOpacity, View, Image, ActivityIndicator } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { goBack, navigate } from '@utils/navigationUtils';
import Wrapper from '@components/globle/Wrapper';
import CustomText from '@components/globle/CustomText';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Colors } from '@constants/Colors';
import { Search } from '@assets/icons/svg';
import { fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import CustomHeader from '@components/globle/CustomHeader';
import axiosInstance from '@features/apiConfig';
// @ts-ignore
import _ from 'lodash';
import EmptyData from '@components/globle/EmptyData';

const SearchScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [activeView, setActiveView] = useState('2');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const backAction = () => {
      goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  const fetchResult = async () => {
    const params = {
      search: searchTerm,
      maincategory_id: activeView,
    };
    setLoading(true);

    try {
      const response = await axiosInstance.post('search', params);
      setFilteredData(response?.data?.data || []);
    } catch (error: any) {
      // console.log('Search failed:', error?.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const debouncedFetchResult = useCallback(_.debounce(fetchResult, 300), [searchTerm, activeView]);

  useEffect(() => {
    if (searchTerm === '') {
      setFilteredData([]);
    } else {
      debouncedFetchResult();
    }

    return () => {
      debouncedFetchResult.cancel();
    };
  }, [searchTerm, activeView, debouncedFetchResult]);


  const renderItem = ({ item }: any) => {

    const date = _.isNil(item?.created_at) ? new Date() : new Date(item.created_at);
    const formattedDate = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);

    const isBusinessView = activeView === '2';
    const name = isBusinessView ? item?.business_name : item?.heading;
    const address = isBusinessView ? item?.address : item?.addressevent;
    const parsedImage = item?.bannerimage ? JSON.parse(item.bannerimage) : [];
    const imageUrl = isBusinessView ? item?.business_image : parsedImage[0] || '';

    return (
      <TouchableOpacity
        onPress={() => {
          activeView === '2'
            ? navigate('ListingDetail', { item: item, id: item?.id })
            : navigate('EventDetail', {  id: item?.id });

        }}
        activeOpacity={0.7} style={styles.resultItem}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (

          <View style={styles.placeholderImage} />
        )}
        <View style={styles.textContainer}>
          <CustomText numberOfLines={1} style={styles.title}>
            {name || 'No Title'}
          </CustomText>
          <View style={styles.detailsContainer}>
            <CustomText style={styles.details}>
              {item?.created_at ? formattedDate : 'Unknown Date'}{' | '}
            </CustomText>
            <CustomText numberOfLines={1} style={styles.address}>
              {address || 'No Address'}
            </CustomText>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const toggleView = (view: any) => {
    setActiveView(view);
    setFilteredData([]);
  };

  return (
    <Wrapper>
      <CustomHeader title="Search" left={true} onBack={goBack} />
      <View style={styles.container}>
        <View style={styles.searchContainer}>
          <SvgXml
            xml={handleSvgIcon({ iconColor: Colors.White, iconName: Search })}
            width={screenWidth * 0.06}
            height={screenWidth * 0.06}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Type your search here."
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholderTextColor={Colors.Black_60}
            onEndEditing={() => { (searchTerm?.length === 0 && filteredData?.length > 0) && debouncedFetchResult() }}
          />
        </View>

        <View style={styles.buttonContainer}>
          {['2', '3'].map((view) => (
            <TouchableOpacity
              key={view}
              activeOpacity={0.8}
              style={[styles.button, activeView === view && styles.activeButton]}
              onPress={() => toggleView(view)}
            >
              <Image
                source={view === '2' ? require('@assets/icons/list.png') : require('@assets/icons/event.png')}
                style={styles.icon}
                tintColor={activeView === view ? Colors.White : Colors.Black}
              />
              <CustomText
                // @ts-ignore
                style={[styles.buttonText, { color: activeView === view ? Colors.White : Colors.Black }]}>
                {view === '2' ? 'Listing' : 'Event'}
              </CustomText>
            </TouchableOpacity>
          ))}
        </View>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.White} />
        ) :
          <>
            {
              // @ts-ignore
              filteredData !== 'No available data' ?
                <FlatList
                  data={filteredData}
                  renderItem={renderItem}
                  keyExtractor={(item: any) => item?.id}
                  style={styles.resultsList}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.resultsContentContainer}
                  ListEmptyComponent={() => (
                    <EmptyData />
                  )}
                />
                : <EmptyData />
            }
          </>
        }
      </View>
    </Wrapper>
  );
};

export default SearchScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingBottom:0
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: Colors.Border,
    borderWidth: 0.6,
    borderRadius: 4,
    paddingHorizontal: 10,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    height: screenWidth * 0.11,
    padding: 0,
    fontSize: fontSize.h15,
    fontFamily: Medium,
    color: Colors.White,
  },
  resultsList: {
    flex: 1,
  },
  resultsContentContainer: {
    paddingBottom: 40,
  },
  resultItem: {
    flexDirection: 'row',
    paddingVertical: screenWidth * 0.02,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_80,
    alignItems: 'center',
    gap: screenWidth * 0.04,
  },
  image: {
    width: screenWidth * 0.14,
    height: screenWidth * 0.14,
    borderRadius: 100,
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: screenWidth * 0.14,
    height: screenWidth * 0.14,
    borderRadius: 100,
    backgroundColor: Colors.Black_80
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    color: Colors.White,
    lineHeight: 25,
  },
  detailsContainer: {
    flexDirection: 'row',
  },
  details: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: '#737373',
  },
  address: {
    width: '75%',
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: '#737373',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: screenWidth*0.06,
    marginTop:screenWidth*0.04
  },
  button: {
    width: '48%',
    height: screenWidth * 0.09,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E2E3E4',
    borderRadius: 4,
    flexDirection: 'row',
    gap: 6,
  },
  activeButton: {
    backgroundColor: Colors.Primary,
  },
  icon: {
    width: screenWidth * 0.05,
    height: screenWidth * 0.05,
    resizeMode: 'contain',
  },
  buttonText: {
    fontSize: fontSize.h14,
    fontFamily: Medium,
  },
  emptyListText: {
    textAlign: 'center',
    fontSize: fontSize.h12,
    fontFamily: Regular,
  },
});
