import { createSlice } from '@reduxjs/toolkit';

interface CartEntry {
    item: any;
    quantity: number;
}

interface cartState {
    // One cart per listing/business, keyed by its id.
    carts: { [businessKey: string]: { [key: string]: CartEntry } };
}

const initialState: cartState = {
    carts: {},
};

// Products and services can share the same id, so entries are keyed by the
// cartKey built in @features/catalogService (e.g. product_73 / service_73).
export const getCartKey = (item: any) => item?.cartKey || String(item?.id);

// Each listing keeps its own cart, so items added in one listing never show up
// in another one.
export const getBusinessKey = (businessId: any) =>
    businessId === undefined || businessId === null
        ? 'default'
        : String(businessId);

export const SERVICE_TYPE = 'service';

export const isServiceItem = (item: any) => item?.type === SERVICE_TYPE;

// Also repairs state persisted by an older version of this slice.
const getBusinessCart = (state: cartState, businessId: any) => {
    if (!state.carts) {
        state.carts = {};
    }
    const businessKey = getBusinessKey(businessId);
    if (!state.carts[businessKey]) {
        state.carts[businessKey] = {};
    }
    return state.carts[businessKey];
};

const removeItemsByType = (items: any, service: boolean) => {
    Object.keys(items).forEach(key => {
        if (isServiceItem(items[key]?.item) === service) {
            delete items[key];
        }
    });
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        updateCartQuantity: (state, action) => {
            const { businessId, item, change } = action.payload;
            const items = getBusinessCart(state, businessId);
            const key = getCartKey(item);
            const quantity = (items[key]?.quantity || 0) + change;
            if (quantity <= 0) {
                delete items[key];
                return;
            }
            // Adding a product drops the selected service - one listing holds
            // either products or one service, never both.
            if (!isServiceItem(item)) {
                removeItemsByType(items, true);
            }
            items[key] = { item, quantity };
        },
        // Services are a single choice: selecting one drops the previous one
        // and every product of that listing, selecting the same one clears it.
        selectCartService: (state, action) => {
            const { businessId, item } = action.payload;
            const items = getBusinessCart(state, businessId);
            const key = getCartKey(item);
            const isSelected = !!items[key];
            state.carts[getBusinessKey(businessId)] = isSelected
                ? {}
                : { [key]: { item, quantity: 1 } };
        },
        removeCartItem: (state, action) => {
            const { businessId, item } = action.payload;
            const items = getBusinessCart(state, businessId);
            delete items[getCartKey(item)];
        },
        clearBusinessCart: (state, action) => {
            const { businessId } = action.payload;
            if (!state.carts) {
                state.carts = {};
            }
            state.carts[getBusinessKey(businessId)] = {};
        },
        resetCartState: () => initialState,
    },
    extraReducers: builder => {
        builder.addCase('otp/logout', () => initialState);
    },
});

export const {
    updateCartQuantity,
    selectCartService,
    removeCartItem,
    clearBusinessCart,
    resetCartState,
} = cartSlice.actions;
export default cartSlice.reducer;
