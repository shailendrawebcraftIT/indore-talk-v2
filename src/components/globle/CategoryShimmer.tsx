import React from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import { screenWidth } from '@constants/Scaling';
import CustomSkeleton from '@components/ui/CustomSkeleton';

const CategoryShimmer: React.FC = () => {
  const shimmerArray = Array.from({ length: 5 });

  return (
    <View style={styles.container}>
      <FlatList
        data={shimmerArray}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={() => (
          <ShimmerPlaceholder
            LinearGradient={LinearGradient}
            style={styles.icon}
            shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
          />
        )}
      />

      <CustomSkeleton/>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  icon: {
    width: screenWidth * 0.15,
    height: screenWidth * 0.08,
    borderRadius: 4,
    marginLeft: 16,
  },
});

export default CategoryShimmer;
