import React from 'react';
import CustomToastMessage from '@components/globle/CustomToastMessage';

// Define a type for the props to enhance type safety
interface ToastProps {
    msg?: string;
}

// Define the configuration for different toast types
export const toastConfig = {
    successToast: ({ props }: { props: ToastProps }) => (
        <CustomToastMessage type="successToast" msg={props?.msg || 'Success'} />
    ),

    warningToast: ({ props }: { props: ToastProps }) => (
        <CustomToastMessage type="warningToast" msg={props?.msg || 'Warning'} />
    ),

    normalToast: ({ props }: { props: ToastProps }) => (
        <CustomToastMessage type="normalToast" msg={props?.msg || 'Notification'} />
    )
};

export default toastConfig;
