import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import CustomText from '@components/globle/CustomText'
import { fontSize } from '@constants/Scaling'

const CategoryEmpty = ({ error }: any) => {
    return (
        <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            width: '92%',
            alignSelf: 'center'
        }}>
            <CustomText style={{
                fontSize: fontSize.h18,
                textAlign: 'center',
                lineHeight: 22
            }}>{error}</CustomText>
        </View>
    )
}

export default CategoryEmpty
