import React, {useCallback, useEffect, useRef, useState, memo} from 'react';
import {FlatList, View, StyleSheet, ActivityIndicator} from 'react-native';
import {useDispatch} from 'react-redux';
import {Colors} from '@constants/Colors';
import useStorage from '@utils/useStorage';
import {screenWidth} from '@constants/Scaling';
import EmptyData from '@components/globle/EmptyData';
import {listingThunk} from '@features/slice/listingSlice';
import ImageCard from './ImageCard';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import _ from 'lodash';
import {resetLikeState} from '@features/slice/likeSlice';
import {useIsFocused} from '@react-navigation/native';

interface NewsItem {
  id: string;
  videourl: string;
  videos?: string;
}

interface PastCardProps {
  subCategory: any;
}

const ListingCard: React.FC<PastCardProps> = ({subCategory}) => {
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  const {profile} = useStorage();

  // -------------------------------
  // CACHE PER SUBCATEGORY
  // -------------------------------
  const cacheRef = useRef<{
    [key: string]: {
      data: NewsItem[];
      page: number;
      hasMore: boolean;
    };
  }>({});

  const cacheKey = `${subCategory?.id}`;
  const [data, setData] = useState<NewsItem[]>([]);
  const [page, setPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setISLoading] = useState(true);

  // -------------------------------
  // FETCH API
  // -------------------------------
  const fetchData = async (pageNumber: number, isRefresh = false) => {
    setLoadingMore(true);
    setISLoading(true);

    try {
      const params = _.omitBy(
        {
          page: pageNumber,
          limit: 5,
          category_id: subCategory?.category_id,
          sub_category_id: subCategory?.id,
          user_id: profile?.id ?? 0,
        },
        _.isNil,
      );
      const response: any = await dispatch(listingThunk({params}));
      const newData = _.get(response, 'payload.data', []);
      const merged = pageNumber === 0 ? newData : [...data, ...newData];

      // Save in cache
      cacheRef.current[cacheKey] = {
        data: merged,
        page: pageNumber,
        hasMore: newData.length > 0,
      };

      setData(merged);
      setHasMore(newData.length > 0);
    } catch (err) {
      /* console.log('API Error:', err); */
      setHasMore(false);
    } finally {
      setLoadingMore(false);
      setISLoading(false);
      setRefreshing(false);
    }
  };

  // -------------------------------
  // LOAD WHEN TAB IS FOCUSED
  // -------------------------------
  useEffect(() => {
    if (!isFocused) return;

    // If cache exists for this subcategory → restore instantly
    if (cacheRef.current[cacheKey]) {
      const cached = cacheRef.current[cacheKey];
      setData(cached.data);
      setPage(cached.page);
      setHasMore(cached.hasMore);
      setISLoading(false);
    } else {
      // No cache → Call API first time
      setPage(0);
      fetchData(0);
    }
  }, [isFocused, subCategory,profile?.id]);

  // -------------------------------
  // PAGINATION
  // -------------------------------
  useEffect(() => {
    if (page > 0) {
      fetchData(page);
    }
  }, [page,profile?.id]);

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMore && !isLoading) {
      setPage(prev => prev + 1);
    }
  }, [loadingMore, hasMore, isLoading, profile?.id]);

  // -------------------------------
  // PULL TO REFRESH
  // -------------------------------
  const handleRefresh = () => {
    setRefreshing(true);
    setPage(0);
    dispatch(resetLikeState());
    fetchData(0, true);
  };

  return (
    <View style={styles.container}>
      {isLoading && page === 0 ? (
        <CustomSkeleton />
      ) : (
        <FlatList
          data={data}
          extraData={data}
          keyExtractor={item => item?.id}
          renderItem={({item}) => (
            <View style={styles.videoContainer}>
              <ImageCard item={item} />
            </View>
          )}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.2}
          initialNumToRender={10}
          contentContainerStyle={
            data.length === 0
              ? styles.emptyListContainer
              : {paddingBottom: screenWidth / 4}
          }
          ListFooterComponent={
            loadingMore && data.length > 0 ? (
              <ActivityIndicator size="large" color={Colors.White} />
            ) : null
          }
          ListEmptyComponent={() =>
            !isLoading && data.length === 0 && <EmptyData />
          }
          refreshing={refreshing}
          onRefresh={handleRefresh}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.Background,
    marginTop: screenWidth * 0.02,
  },
  videoContainer: {
    width: '92%',
    alignSelf: 'center',
    marginBottom: screenWidth * 0.05,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});

export default memo(ListingCard);
