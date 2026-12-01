import { BackHandler, StyleSheet, View } from 'react-native';
import React, { useEffect } from 'react';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import { goBack } from '@utils/navigationUtils';
import { useRoute } from '@react-navigation/native';
import WebView from 'react-native-webview';

const AboutUs = () => {
  const route = useRoute();
  // @ts-ignore
  const { title,url } = route?.params || {};

  useEffect(() => {
    const backAction = () => {
      goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  return (
    <Wrapper>
      <CustomHeader title={title} left={true} onBack={goBack} />
      <View style={styles.webViewContainer}>
        <WebView source={{ uri: url }} style={styles.webView} />
      </View>
    </Wrapper>
  );
};

export default AboutUs;

const styles = StyleSheet.create({
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
});
