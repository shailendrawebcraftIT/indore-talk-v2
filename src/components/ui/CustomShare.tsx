import React, { memo } from 'react';
import { TouchableOpacity } from 'react-native';
import { Colors } from '@constants/Colors';
import { screenWidth } from '@constants/Scaling';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Share as ShareIcon } from '@assets/icons/svg';
import Share from 'react-native-share'
import RNFetchBlob from 'rn-fetch-blob';
import { IMG_URL } from '@utils/urls';

interface CustomShareProps {
    item?: any;
    type?: any;
}

const CustomShare: React.FC<CustomShareProps> = ({ item, type }) => {
    const getImageSource = (imageUri: string) => {
        return imageUri?.startsWith('/dummy/blank.jpg') ? IMG_URL + imageUri : imageUri;
    };
    const imageUrl = getImageSource(item?.bannerimage ? item.bannerimage[0] : item?.business_image)

    const profileUrl = `https://app.indoretalk.com/${type}/${item?.id}`;
    const title = item?.heading || item?.business_name || 'Check this out!';


    const handleShare = async () => {
        let image: any = null
        RNFetchBlob.config({
            fileCache: true,
        })
            .fetch('GET', imageUrl)
            .then((resp) => {
                image = resp.path();
                return resp.readFile('base64');
            })
            .then(async (base64Str) => {
                const content = `${title} \n\n ${profileUrl}`;
                const base64Data = `data:image/jpeg;base64,${base64Str}`;

                const shareOption = {
                    message: content,
                    url: base64Data,
                    // title: 'This is title',
                    type: 'image/jpeg',
                };
                await Share.open(shareOption);
                return RNFetchBlob.fs.unlink(image);
            });
    }


    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleShare}
        >
            <SvgXml
                xml={handleSvgIcon({ iconColor: Colors.White, iconName: ShareIcon })}
                width={screenWidth * 0.055}
                height={screenWidth * 0.055}
            />
        </TouchableOpacity>
    );
};

export default memo(CustomShare);



