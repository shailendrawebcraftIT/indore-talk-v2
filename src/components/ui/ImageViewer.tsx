import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ImageZoomViewer from 'react-native-image-zoom-viewer';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const MyImageZoomViewer = ({ images, isVisible, toggleViewImage, currentIndex }: any) => {
  return (
    <Modal
      visible={isVisible}
      presentationStyle="fullScreen"
      animationType="fade"
      onRequestClose={toggleViewImage}
    >
      <SafeAreaProvider style={styles.container}>
        <SafeAreaView style={styles.container}>
          <View style={styles.container}>
            <ImageZoomViewer
              imageUrls={images?.map((url: string) => ({ url }))}
              index={currentIndex}
              onSwipeDown={toggleViewImage}
              enableSwipeDown={true}
              renderIndicator={(index, total) => (
                <View pointerEvents="none" style={styles.counter}>
                  <Text style={styles.counterText}>{index} / {total}</Text>
                </View>
              )}
            />
            <TouchableOpacity
              onPress={toggleViewImage}
              accessibilityRole="button"
              accessibilityLabel="Close image viewer"
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  counter: {
    position: 'absolute',
    top: 8,
    left: 60,
    right: 60,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    color: 'white',
    fontSize: 16,
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: 'white',
    fontSize: 32,
    lineHeight: 36,
  },
});

export default MyImageZoomViewer;
