import React, { useCallback, useEffect, useState, memo, useRef } from 'react';
import { FlatList, View, StyleSheet, ActivityIndicator } from 'react-native';
import ImageCard from './ImageCard';
import VideoCard from './VideoCard';
import YoutubeCard from './YoutubeCard';
import useStorage from '@utils/useStorage';
import EmptyData from '@components/globle/EmptyData';
import { screenWidth } from '@constants/Scaling';
import { exploreThunk } from '@features/slice/exploreSlice';
import SbuCategoryBar from '@navigation/SubCategoryBar';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import EventCard from '@components/events/EventCard';
import { eventThunk } from '@features/slice/eventSlice';
import { useDispatch } from 'react-redux';
// @ts-ignore
import _ from 'lodash';
import { resetLikeState } from '@features/slice/likeSlice';
import { useIsFocused } from '@react-navigation/native';

interface NewsItem {
  id: string;
  videourl: string;
  videos?: string;
}

interface PastCardProps {
  category: any;
  mainCategory: any;
}

const MediaItem: React.FC<{ item: NewsItem; isCurrentlyVisible?: boolean }> = ({
  item,
  isCurrentlyVisible,
}) => {
  if (item.videos) {
    return <VideoCard item={item} pause={!isCurrentlyVisible} />;
  }
  return item?.videourl ? (
    <YoutubeCard item={item} />
  ) : (
    <ImageCard item={item} />
  );
};

const PostCard: React.FC<PastCardProps> = ({ category, mainCategory }) => {
  const dispatch = useDispatch();
  const categoryId = category?.id;

  const [page, setPage] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [data, setData] = useState<NewsItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { profile } = useStorage();
  const isFocused = useIsFocused();
  const hasLoadedOnce = useRef(false);
  const loadingMoreRef = useRef(false);

  const [viewableItems, setViewableItems] = useState<string[]>([]);
  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }: any) =>
    setViewableItems(viewableItems.map((item: any) => item?.key)),
  ).current;

  // -------------------------
  // Fetch Data
  // -------------------------
  const fetchData = async (currentPage: number) => {
    try {
      if (currentPage > 0) loadingMoreRef.current = true;
      setLoadingMore(true);
      if (currentPage === 0) setIsLoading(true);

      const params = _.omitBy(
        {
          page: currentPage,
          limit: 5,
          category_id: categoryId,
          user_id: profile?.id ?? 0,
          ...(mainCategory === '3' && { event_type: 'post' }),
        },
        _.isNil,
      );
      /* console.log(params, 'params'); */

      let response =
        mainCategory === '1'
          ? await dispatch(exploreThunk({ params }))
          : await dispatch(eventThunk({ params }));
      /* console.log(response?.data, 'response'); */
      const newData = _.get(response, 'payload.data', []);

      setData(prev => (currentPage === 0 ? newData : [...prev, ...newData]));

      setHasMore(newData.length > 0);
    } catch (error) {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
      loadingMoreRef.current = false;
      setRefreshing(false);
      setIsLoading(false);
    }
  };

  /* console.log(profile?.id,'profile?.id') */
  // -------------------------
  // Initial Load ONCE per tab
  // -------------------------
  useEffect(() => {
    if (isFocused && !hasLoadedOnce.current) {
      hasLoadedOnce.current = true;
      fetchData(0);
    }
  }, [isFocused, profile?.id]);

  // -------------------------
  // Pagination load (page change)
  // -------------------------
  useEffect(() => {
    if (page > 0 && isFocused) {
      fetchData(page);
    }
  }, [page, profile?.id]);

  // -------------------------
  // Refresh
  // -------------------------
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(0);
    hasLoadedOnce.current = true; // Ensure load only once logic stays clean
    dispatch(resetLikeState());
    fetchData(0);
  }, []);

  // -------------------------
  // Load More
  // -------------------------
  const handleLoadMore = useCallback(() => {
    if (!loadingMoreRef.current && hasMore) {
      loadingMoreRef.current = true;
      setPage(prev => prev + 1);
    }
  }, [hasMore]);

  // -------------------------
  // CASE: Category Has Subcategories (Events)
  // -------------------------
  if (category?.sub_category?.length > 0 && mainCategory === '2') {
    return <SbuCategoryBar subCategory={category?.sub_category} />;
  }

  // -------------------------
  // Loader for first time
  // -------------------------
  if (isLoading && page === 0) {
    return <CustomSkeleton />;
  }

  return (
    <View style={{ marginTop: screenWidth * 0.02 }}>
      <FlatList
        data={data}
        extraData={data}
        keyExtractor={item => item?.id}
        renderItem={({ item }) => (
          <View style={styles.videoContainer}>
            {mainCategory == '1' ? (
              <MediaItem
                item={item}
                isCurrentlyVisible={viewableItems.includes(item?.id)}
              />
            ) : (
              <EventCard item={item} />
            )}
          </View>
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.2}
        initialNumToRender={10}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        contentContainerStyle={
          data?.length === 0
            ? styles.emptyListContainer
            : { paddingBottom: screenWidth / 4 }
        }
        ListFooterComponent={
          loadingMore && data.length !== 0 ? (
            <ActivityIndicator size="large" color="#FFFFFF" />
          ) : null
        }
        ListEmptyComponent={() =>
          !isLoading && data?.length === 0 && <EmptyData />
        }
        onRefresh={handleRefresh}
        refreshing={refreshing}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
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

export default memo(PostCard);
