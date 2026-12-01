import {
    CommonActions,
    createNavigationContainerRef,
    StackActions
} from "@react-navigation/native";

export const navigationRef = createNavigationContainerRef()

export function resetToLinkedDetail(
    routeName: 'ExploreDetail' | 'ListingDetail' | 'EventDetail',
    id: string,
    isLoggedIn: boolean,
) {
    if (!navigationRef.isReady()) return;
    const tabName = routeName === 'ExploreDetail' ? 'Explore'
        : routeName === 'ListingDetail' ? 'Listing' : 'Events';
    navigationRef.dispatch(CommonActions.reset({
        index: 1,
        routes: [
            isLoggedIn ? { name: 'BottomTab', params: { screen: tabName } } : { name: 'Login' },
            { name: routeName, params: { id } },
        ],
    }));
}

export function resetToExploreDetail(id: string, isLoggedIn: boolean) {
    resetToLinkedDetail('ExploreDetail', id, isLoggedIn);
}

export function openOrdersAfterPayment(tab: string) {
    if (navigationRef.isReady()) {
        navigationRef.dispatch(CommonActions.reset({
            index: 1,
            routes: [
                {
                    name: 'BottomTab',
                    state: {
                        index: 1,
                        routes: [{ name: 'Explore' }, { name: 'Listing' }],
                    },
                },
                { name: 'MyOrders', params: { tab } },
            ],
        }));
    }
}

// Give native gestures and hardware Back the same safe destination as the header.
export function openTicketAfterPayment(item: object, eventDate?: string) {
    if (!navigationRef.isReady()) return;
    navigationRef.dispatch(CommonActions.reset({
        index: 1,
        routes: [
            { name: 'BottomTab', params: { screen: 'Events' } },
            { name: 'ViewTicket', params: { item, ...(eventDate ? { eventDate } : {}) } },
        ],
    }));
}

// Leave the completed booking stack so Back cannot reopen its payment screen.
export function returnToEventsAfterTicket() {
    if (!navigationRef.isReady()) return;
    navigationRef.dispatch(CommonActions.reset({
        index: 0,
        routes: [{ name: 'BottomTab', params: { screen: 'Events' } }],
    }));
}

export async function navigate(routeName: string, params?: object,) {
    navigationRef.isReady()
    if (navigationRef?.isReady()) {
        navigationRef.dispatch(CommonActions.navigate(routeName, params))
    }
}


export async function goBack() {
    navigationRef.isReady()
    if (navigationRef?.isReady()) {
        navigationRef.dispatch(CommonActions.goBack())
    }
}


export async function replace(routeName: string, params?: object) {
    navigationRef.isReady()
    if (navigationRef?.isReady()) {
        navigationRef.dispatch(StackActions.replace(routeName, params))
    }
}


export async function resetAndNavigate(routeName: string) {
    navigationRef.isReady()
    if (navigationRef?.isReady()) {
        navigationRef.dispatch(CommonActions.reset({
            index: 0,
            routes: [{ name: routeName }]
        }))
    }
}


export async function push(routeName: string, params?: object,) {
    navigationRef.isReady()
    if (navigationRef?.isReady()) {
        navigationRef.dispatch(StackActions.push(routeName, params))
    }
}


export async function prepareNavigation() {
    navigationRef.isReady()
}
