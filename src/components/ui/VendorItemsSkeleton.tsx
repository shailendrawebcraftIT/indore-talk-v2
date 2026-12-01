import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import { screenWidth } from '@constants/Scaling';
import { Colors } from '@constants/Colors';

const Block = ({ width, height }: { width: number; height: number }) => (
  <ShimmerPlaceholder
    LinearGradient={LinearGradient}
    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
    width={screenWidth * width}
    height={screenWidth * height}
    style={styles.block}
  />
);

export default function VendorItemsSkeleton({
  service = false,
  accessibilityLabel,
}: {
  service?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <View
      accessible
      accessibilityLabel={
        accessibilityLabel || (service ? 'Loading your services' : 'Loading your products')
      }
      accessibilityState={{ busy: true }}
    >
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {[0, 1, 2, 3, 4].map(index => (
          <View key={index} style={[styles.row, index < 4 && styles.separator]}>
            <Block width={0.2} height={0.2} />
            <View style={styles.info}>
              <Block width={0.48} height={0.045} />
              <Block width={0.65} height={0.027} />
              <Block width={0.54} height={0.027} />
              {service && <Block width={0.3} height={0.035} />}
              <View style={styles.bottomRow}>
                <Block width={0.23} height={0.045} />
                <Block width={0.12} height={0.065} />
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: 4 },
  row: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    paddingVertical: screenWidth * 0.035,
  },
  separator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_60,
  },
  info: { flex: 1, gap: screenWidth * 0.018 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
