import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    clearBusinessCart,
    getBusinessKey,
    getCartKey,
    isServiceItem,
    removeCartItem,
    selectCartService,
    updateCartQuantity,
} from '@features/slice/cartSlice';

// ---------------------------------------------------------------------------
// Single entry point to the cart.
//
// The cart itself lives in the redux store (@features/slice/cartSlice), so the
// listing screen and the cart screen always read and write the same data. This
// hook is the only thing the UI talks to, which keeps the components unaware of
// the store and lets the cart APIs be added later in one place.
//
// Every listing has its own cart, so the hook must be given the listing id it
// belongs to.
// ---------------------------------------------------------------------------

const useCart = (businessId?: any) => {
    const dispatch = useDispatch();
    const businessKey = getBusinessKey(businessId);
    const cartState = useSelector(
        (state: any) => state?.cart?.carts?.[businessKey],
    );
    // Stable reference while the store rehydrates.
    const cart = useMemo(() => cartState || {}, [cartState]);

    const updateQuantity = useCallback(
        (item: any, change: number) => {
            // API (later): dispatch(updateCartThunk({ id: item?.id, change }))
            dispatch(updateCartQuantity({ businessId, item, change }));
        },
        [dispatch, businessId],
    );

    const getQuantity = useCallback(
        (item: any) => cart[getCartKey(item)]?.quantity || 0,
        [cart],
    );

    const addItem = useCallback(
        (item: any) => updateQuantity(item, 1),
        [updateQuantity],
    );

    const incrementItem = useCallback(
        (item: any) => updateQuantity(item, 1),
        [updateQuantity],
    );

    const decrementItem = useCallback(
        (item: any) => updateQuantity(item, -1),
        [updateQuantity],
    );

    const removeItem = useCallback(
        (item: any) => dispatch(removeCartItem({ businessId, item })),
        [dispatch, businessId],
    );

    // Services are a single choice, so they never go through updateQuantity.
    const selectService = useCallback(
        (item: any) => dispatch(selectCartService({ businessId, item })),
        [dispatch, businessId],
    );

    const clearCart = useCallback(
        () => dispatch(clearBusinessCart({ businessId })),
        [dispatch, businessId],
    );

    const cartItems = useMemo(() => Object.values(cart) as any[], [cart]);

    const totalCount = useMemo(
        () => cartItems.reduce((total, entry) => total + entry?.quantity, 0),
        [cartItems],
    );

    const selectedService = useMemo(
        () => cartItems.find(entry => isServiceItem(entry?.item)) || null,
        [cartItems],
    );

    const totalAmount = useMemo(
        () =>
            cartItems.reduce(
                (total, entry) =>
                    total + Number(entry?.item?.price || 0) * entry?.quantity,
                0,
            ),
        [cartItems],
    );

    return {
        cart,
        cartItems,
        totalCount,
        totalAmount,
        getQuantity,
        addItem,
        incrementItem,
        decrementItem,
        removeItem,
        selectService,
        selectedService,
        clearCart,
    };
};

export default useCart;
