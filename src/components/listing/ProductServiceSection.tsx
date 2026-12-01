import React, { FC, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomText from '@components/globle/CustomText';
import EmptyData from '@components/globle/EmptyData';
import ProductCard from './ProductCard';
import MyImageZoomViewer from '@components/ui/ImageViewer';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';
import { CatalogTabData } from '@constants/Data';
import {
  ALL_CATEGORY_ID,
  CATALOG_TYPE,
  fetchCatalog,
  filterByCategory,
} from '@features/catalogService';

interface Props {
  disabled?: boolean;
  businessId?: any;
  getQuantity: (item: any) => number;
  onAdd: (item: any) => void;
  onIncrement: (item: any) => void;
  onDecrement: (item: any) => void;
  onSelectService: (item: any) => void;
  onRemove: (item: any) => void;
}

const ProductServiceSection: FC<Props> = ({
  businessId,
  disabled = false,
  getQuantity,
  onAdd,
  onIncrement,
  onDecrement,
  onSelectService,
  onRemove,
}) => {
  const [activeTab, setActiveTab] = useState<string>(CATALOG_TYPE.PRODUCT);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [catalogs, setCatalogs] = useState<
    Record<
      string,
      {
        categories: any[];
        items: any[];
        activeCategoryId: number;
        error: boolean;
      }
    >
  >({});

  useEffect(() => {
    let isActive = true;
    setCatalogs({});
    setActiveTab(CATALOG_TYPE.PRODUCT);

    // Load both tabs independently: an empty tab must not hide the other one.
    const loadCatalog = async (tab: string) => {
      try {
        const response = await fetchCatalog(tab, businessId);
        if (isActive) {
          setCatalogs(previous => ({
            ...previous,
            [tab]: {
              categories: response?.categories || [],
              items: response?.items || [],
              activeCategoryId: ALL_CATEGORY_ID,
              error: false,
            },
          }));
        }
      } catch {
        if (isActive) {
          setCatalogs(previous => ({
            ...previous,
            [tab]: {
              categories: [],
              items: [],
              activeCategoryId: ALL_CATEGORY_ID,
              error: true,
            },
          }));
        }
      }
    };
    void loadCatalog(CATALOG_TYPE.PRODUCT);
    void loadCatalog(CATALOG_TYPE.SERVICE);

    return () => {
      isActive = false;
    };
  }, [businessId]);

  const catalog = catalogs[activeTab];
  const categories = catalog?.categories;
  const items = catalog?.items;
  const activeCategoryId = catalog?.activeCategoryId ?? ALL_CATEGORY_ID;
  const loading = !catalog;
  const error = catalog?.error;

  const onSelectCategory = (categoryId: number) => {
    setCatalogs(previous => ({
      ...previous,
      [activeTab]: { ...previous[activeTab], activeCategoryId: categoryId },
    }));
  };

  const filteredItems = useMemo(
    () => filterByCategory(items, activeCategoryId),
    [items, activeCategoryId],
  );

  /* console.log(filteredItems, 'filteredItems'); */
  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {CatalogTabData?.map((tab: string) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                isActive ? styles.tabActive : styles.tabInactive,
              ]}
            >
              <CustomText
                style={isActive ? styles.tabTextActive : styles.tabTextInactive}
              >
                {tab}
              </CustomText>
            </TouchableOpacity>
          );
        })}
      </View>

      {disabled && (
        <CustomText style={styles.emptyText}>
          This business is currently closed. Ordering and booking are
          unavailable.
        </CustomText>
      )}

      {!!items?.length && categories?.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          {categories?.map((category: any) => {
            const isActive = activeCategoryId === category?.id;
            return (
              <TouchableOpacity
                activeOpacity={0.7}
                key={category?.id}
                onPress={() => onSelectCategory(category?.id)}
                style={[
                  styles.categoryItem,
                  isActive && styles.categoryItemActive,
                ]}
              >
                <CustomText
                  style={
                    isActive ? styles.categoryTextActive : styles.categoryText
                  }
                >
                  {category?.name}
                </CustomText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={Colors.White}
          style={styles.loader}
        />
      ) : error ? (
        <EmptyData />
      ) : filteredItems?.length > 0 ? (
        filteredItems?.map((item: any) => (
          <ProductCard
            key={item?.cartKey || item?.id}
            item={item}
            disabled={disabled}
            quantity={getQuantity(item)}
            onAdd={activeTab === CATALOG_TYPE.SERVICE ? onSelectService : onAdd}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            onRemove={onRemove}
            onImagePress={setPreviewImage}
          />
        ))
      ) : (
        <CustomText style={styles.emptyText}>
          {items?.length
            ? 'No item available in this category.'
            : activeTab === CATALOG_TYPE.SERVICE
            ? 'No services are available at the moment.'
            : 'No products are available at the moment.'}
        </CustomText>
      )}
      {previewImage && (
        <MyImageZoomViewer
          images={[previewImage]}
          isVisible={true}
          currentIndex={0}
          toggleViewImage={() => setPreviewImage(null)}
        />
      )}
    </View>
  );
};

export default ProductServiceSection;

const styles = StyleSheet.create({
  container: {
    marginBottom: screenWidth * 0.02,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    marginVertical: screenWidth * 0.03,
  },
  tab: {
    flex: 1,
    height: screenWidth * 0.11,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: Colors.Primary,
  },
  tabInactive: {
    backgroundColor: Colors.Grey,
  },
  tabTextActive: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  tabTextInactive: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
    color: Colors.Black_60,
  },
  categoryContainer: {
    alignItems: 'center',
    gap: screenWidth * 0.06,
    paddingVertical: screenWidth * 0.015,
  },
  categoryItem: {
    paddingBottom: screenWidth * 0.01,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  categoryItemActive: {
    borderBottomColor: Colors.Primary,
  },
  categoryText: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: Colors.White,
  },
  categoryTextActive: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: Colors.Primary,
  },
  loader: {
    marginVertical: screenWidth * 0.1,
  },
  emptyText: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: Colors.Black_30,
    textAlign: 'center',
    marginVertical: screenWidth * 0.06,
  },
});
