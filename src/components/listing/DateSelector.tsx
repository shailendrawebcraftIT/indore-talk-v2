import React, { FC, useMemo } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';
import { getDayAndMonth, getNextDates } from '@utils/globle';

interface Props {
  title?: string;
  days?: number;
  selectedDate?: string;
  onSelect?: (date: string) => void;
}

const DateSelector: FC<Props> = ({
  title = 'Select Date',
  days = 30,
  selectedDate,
  onSelect,
}) => {
  const dates = useMemo(() => getNextDates(days), [days]);

  return (
    <View style={styles.container}>
      <CustomText style={styles.title}>{title}</CustomText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      >
        {dates?.map((date: string) => {
          const isActive = selectedDate === date;
          const { dayName, dayNumber, monthName } = getDayAndMonth(date);
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              key={date}
              onPress={() => onSelect && onSelect(date)}
              style={[styles.dateItem, isActive && styles.dateItemActive]}
            >
              <CustomText
                style={isActive ? styles.dayNameActive : styles.dayName}
              >
                {dayName}
              </CustomText>
              <View
                style={[
                  styles.dayNumberCircle,
                  isActive && styles.dayNumberCircleActive,
                ]}
              >
                <CustomText
                  style={isActive ? styles.dayNumberActive : styles.dayNumber}
                >
                  {dayNumber}
                </CustomText>
              </View>
              <CustomText
                style={isActive ? styles.dayNameActive : styles.dayName}
              >
                {monthName}
              </CustomText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default DateSelector;

const styles = StyleSheet.create({
  container: {
    marginTop: screenWidth * 0.05,
    gap: screenWidth * 0.03,
  },
  title: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  listContainer: {
    gap: screenWidth * 0.03,
    paddingVertical: 2,
  },
  dateItem: {
    width: screenWidth * 0.16,
    borderRadius: 12,
    backgroundColor: Colors.Grey,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingVertical: screenWidth * 0.02,
  },
  dateItemActive: {
    backgroundColor: Colors.Primary,
  },
  dayName: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: Colors.Black_60,
  },
  dayNameActive: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: Colors.White,
  },
  dayNumberCircle: {
    width: screenWidth * 0.085,
    height: screenWidth * 0.085,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.Black_60,
  },
  dayNumberCircleActive: {
    backgroundColor: Colors.White,
    borderColor: Colors.White,
  },
  dayNumber: {
    fontSize: fontSize.h15,
    fontFamily: SemiBold,
    color: Colors.Black_60,
  },
  dayNumberActive: {
    fontSize: fontSize.h15,
    fontFamily: SemiBold,
    color: Colors.Black,
  },
});
