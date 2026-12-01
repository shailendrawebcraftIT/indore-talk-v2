import { clearSessionCart } from '@features/store';
import { Alert } from "react-native";
import { IMG_URL } from "./urls";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { navigationRef, resetAndNavigate } from "./navigationUtils";

export const newsViewCount = 7200;
export const newsLikeCount = 114;
export const eventViewCount = 200;
export const eventLikeCount = 31;
export const listingLikeCount = 53;
export const listingViewCount = 5300;

export const validateEmail = (email: any) => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
};
export const validateContactNo = (contactNo: any) => {
    // Regex pattern for Indian mobile numbers starting with 6, 7, 8, or 9
    const regex = /^[6-9]\d{9}$/; // Validates exactly 10 digits starting with 6-9
    return regex.test(contactNo);
};

export const isValidOtp = (otp: any) => {
    const otpPattern = /^\d{6}$/;
    return otpPattern.test(otp);
}

// @ts-ignore
export function hasThirtyDaysPassed(loginDate) {
    const loginDateStr = loginDate
    if (!loginDateStr) {
        return false;
    }
    // @ts-ignore
    const loginDate1 = new Date(loginDateStr);
    const now = new Date();
    // @ts-ignore
    const diffTime = now - loginDate1;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays >= 30;
}


export const getTimeAgo = (timestamp: string) => {
    const normalizedTimestamp = timestamp.replace(/(\.\d{3})\d+/, '$1');
    const now = new Date();
    const then = new Date(normalizedTimestamp);
    if (isNaN(then.getTime())) {
        return "Invalid date";
    }
    const difference = now.getTime() - then.getTime();

    if (difference < 0) {
        return "In the future";
    }

    const seconds = Math.floor(difference / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes > 0) {
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
        return `${seconds > 0 ? seconds : 0} second${seconds > 1 ? 's' : ''} ago`;
    }
};


interface SvgIconProps {
    iconName?: any;
    iconColor?: any;
    iconStroke?: any
}

export const handleSvgIcon = ({ iconName, iconColor }: SvgIconProps) => {
    if (!iconName || !iconColor) {
        return iconName;
    }
    const modifiedIcon = iconName
        .replace(/fill="[^"]*"/g, `fill="${iconColor}"`)
        .replace(/stroke="[^"]*"/g, `stroke="${iconColor}"`);

    return modifiedIcon;
}


export const getImageSource = (imageUri: string) => {
    return imageUri?.startsWith('/dummy/blank.jpg') ? IMG_URL + imageUri : imageUri;
};


export const formatDateTime = (dateString: any) => {
    const date = dateString ? new Date(dateString) : new Date()
    const optionsDate: any = { year: 'numeric', month: 'short', day: 'numeric' };
    const optionsTime: any = { hour: '2-digit', minute: '2-digit' };
    const formattedDate = new Intl.DateTimeFormat('en-US', optionsDate)?.format(date);
    const formattedTime = new Intl.DateTimeFormat('en-US', optionsTime)?.format(date);

    return { formattedDate, formattedTime };
};


export const calculateTaxes = (ticketData: any, taxData: any) => {
    const totalAmount = ticketData?.reduce((total: number, ticket: any) => total + ticket?.totalAmount, 0) || 0;
    let percentTax = 0;
    let fixedTax = 0;
    taxData?.forEach((tax: any) => {
        if (tax?.valuetype === 'percent') {
            percentTax += (totalAmount * (parseFloat(tax?.value)) / 100);
            // console.log(percentTax, 'percentTax')
        } else if (tax?.valuetype === 'Fixed') {
            fixedTax += parseFloat(tax?.value);
        }
    });

    return { totalAmount, totalTax: percentTax + fixedTax, percentTax, fixedTax };
};

export const extractTypeAndId = (url: string): { type: string; id: string } => {
    let type: string = '';
    let id: string = '';
    // Regex patterns to match each type of URL
    const explorePattern = /^http:\/\/localhost:3000\/home\/explore\/(\d+)$/;
    const listingPattern = /^http:\/\/localhost:3000\/listing-home\/business\/(\d+)$/;
    const eventPattern = /^http:\/\/localhost:3000\/event-home\/event\/(\d+)$/;

    if (explorePattern.test(url)) {
        type = 'explore';
        id = url.match(explorePattern)![1];
    } else if (listingPattern.test(url)) {
        type = 'listing';
        id = url.match(listingPattern)![1];
    } else if (eventPattern.test(url)) {
        type = 'event';
        id = url.match(eventPattern)![1];
    } else {
        /* console.log('URL format not recognized'); */
    }

    return { type, id };
};

export const extractTypeAndIdLive = (url: string): { type: string; id: string } => {
    let type: string = '';
    let id: string = '';

    // Regex patterns to match each type of URL
    const explorePattern = /^https:\/\/app\.indoretalk\.com\/home\/explore\/(\d+)$/;
    const listingPattern = /^https:\/\/app\.indoretalk\.com\/listing-home\/business\/(\d+)$/;
    const eventPattern = /^https:\/\/app\.indoretalk\.com\/event-home\/event\/(\d+)$/;

    if (explorePattern.test(url)) {
        type = 'explore';
        id = url.match(explorePattern)![1];
    } else if (listingPattern.test(url)) {
        type = 'listing';
        id = url.match(listingPattern)![1];
    } else if (eventPattern.test(url)) {
        type = 'event';
        id = url.match(eventPattern)![1];
    } else {
        /* console.log('URL format not recognized'); */
    }

    return { type, id };
};

export const showSessionExpireAlert = async () => {
    if (navigationRef.getCurrentRoute()?.name === 'ExploreDetail') return;
    // Expired carts must disappear even if the user dismisses the login prompt.
    await clearSessionCart();
    Alert.alert(
        'Session Expired',
        'Your session has expired. Would you like to log in again?',
        [
            { text: 'Cancel', onPress: () => { /* console.log('Cancel Pressed') */ }, style: 'cancel' },
            {
                text: 'Yes', onPress: () => {
                    if (navigationRef.getCurrentRoute()?.name === 'ExploreDetail') return;
                    AsyncStorage.removeItem('profile')
                    AsyncStorage.removeItem('access_token')
                    AsyncStorage.removeItem('display_name')
                    AsyncStorage.removeItem('emailId')
                    AsyncStorage.removeItem('mobile_number')
                    resetAndNavigate('Login')
                }
            },
        ]
    );
};






 

export const padTwoDigits = (value: any) => {
    const count = Number(value) || 0;
    return count < 10 ? `0${count}` : `${count}`;
};


export const formatDuration = (minutes: any) => {
    const totalMinutes = Number(minutes) || 0;
    if (totalMinutes <= 0) {
        return '';
    }
    const hours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;
    if (hours && remainingMinutes) {
        return `${hours} hr ${remainingMinutes} min`;
    }
    if (hours) {
        return `${hours} hr`;
    }
    return `${remainingMinutes} min`;
};


export const getDayAndMonth = (dateStr: any) => {
    const parts = `${dateStr}`.split('-').map(Number);
    const date =
        parts?.length === 3 && !parts.some(isNaN)
            ? new Date(parts[0], parts[1] - 1, parts[2])
            : new Date(dateStr);

    return {
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        monthName: date.toLocaleDateString('en-US', { month: 'short' }),
        monthNumber: date.getMonth() + 1,
        dayNumber: date.getDate(),
    };
};

// YYYY-MM-DD list starting from today, used by the service date picker.
export const getNextDates = (days: number) => {
    const dates: string[] = [];
    const today = new Date();
    for (let index = 0; index < days; index++) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + index,
        );
        const month = `${date.getMonth() + 1}`.padStart(2, '0');
        const day = `${date.getDate()}`.padStart(2, '0');
        dates.push(`${date.getFullYear()}-${month}-${day}`);
    }
    return dates;
};
