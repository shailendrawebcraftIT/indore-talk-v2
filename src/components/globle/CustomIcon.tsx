import { Colors } from '@constants/Colors';
import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

interface CustomIconProps {
    name: keyof typeof localImages;
    size?: number;
    color?: string;
}

const localImages = {
   
    Polls: require('@assets/icons/poll.png'),
    Events: require('@assets/icons/event.png'),
    Listing: require('@assets/icons/list.png'),
    More: require('@assets/icons/more.png'),
};

const CustomIcon: React.FC<CustomIconProps> = ({ name,
    size = 24,
    color = Colors.White,
}) => {
    const isLocalImage = localImages[name] !== undefined;

    if (isLocalImage) {
        const iconStyle: StyleProp<ImageStyle> = [{ width: size, height: size, tintColor: color, resizeMode: 'contain', }];

        return <Image source={localImages[name]} style={iconStyle} />;
    }

    return null;
};


export default CustomIcon;
