import React, { memo } from 'react';
import RenderHtml from 'react-native-render-html';
import { Colors } from '@constants/Colors';
import { fontSize, Regular } from '@constants/Scaling';

const CustomRenderHtml = ({ source }: { source: any }) => {
    return (
        <RenderHtml
            source={{ html: source }}
            tagsStyles={{
                p: {
                    color: Colors.White,
                    fontSize: fontSize.h14,
                    marginBottom: 1,
                    textAlign: 'left',
                },
                li: {
                    color: Colors.White,
                    fontSize: fontSize.h14,
                    fontFamily: Regular,
                },
                ul: {
                    color: Colors.White,
                    fontSize: fontSize.h14,
                    marginLeft: 0,
                    paddingLeft: 8,
                    marginBottom: 2,
                },
                h2: {
                    color: Colors.White,
                    fontSize: fontSize.h16,
                    fontFamily: Regular,
                    marginBottom: 2,

                },
                spam: {
                    color: Colors.White,
                    fontSize: fontSize.h14,
                },
            }}
        />

    );
};

export default memo(CustomRenderHtml);
