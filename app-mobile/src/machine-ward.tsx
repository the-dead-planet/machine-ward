import { Dimensions, Platform, ScaledSize } from "react-native";
import { createAsyncStorage } from "@react-native-async-storage/async-storage";
import { MachineGear, MachineWard, MachineWardComponents } from "@apparatus";
import { Layout, TopBar } from "./layout";
import { Machine } from "./machine/Machine";
import { ErrorFallback } from "./ErrorFallback";
import { MobileMap } from "@mobile-apparatus";
import { MobileChronoLens } from "@mobile-apparatus";
import { navigationRef, RootStackParamList } from "./navigation";
import { Media, MediaSubscriptionDefinition, Orientation } from "@ui";
import { StartupLoading } from './StartupLoading';
import { MobileCartomancer } from "./machine/MobileCartomancer";

const AsyncStorage = createAsyncStorage('machine-ward');

export class MobileMachineWard extends MachineWard<MobileMap, MobileChronoLens, keyof RootStackParamList> {
    public constructor(gears: MachineGear<MobileMap, MobileChronoLens>[]) {
        const getMedia = (window: ScaledSize): Media => {
            const { width, height } = Dimensions.get('window');

            return {
                windowWidth: width,
                windowHeight: height,
                orientation: window.width > height
                    ? Orientation.Landscape
                    : Orientation.Portrait
            };
        };

        const mediaSubscription: MediaSubscriptionDefinition = {
            initial: () => getMedia(Dimensions.get('window')),
            subscribe: (onChange) => {
                const handler = ({ window }: { window: ScaledSize }) => {
                    onChange(getMedia(window));
                };

                const subscription = Dimensions.addEventListener('change', handler);

                return {
                    unsubscribe: () => {
                        subscription.remove();
                    }
                }
            }
        };

        super(
            gears,
            {
                cartomancer: MobileCartomancer,
                chronoLens: MobileChronoLens,
                storage: AsyncStorage,
                media: mediaSubscription,
                primaryShortcutModifier: Platform.OS === "ios" ? "meta" : "control",
                supportsBackdropBlur: false,
            },
            __DEV__,
        );
    }

    public components: MachineWardComponents<keyof RootStackParamList> = {
        loadingComponent: StartupLoading,
        errorFallbackComponent: ErrorFallback,
        layoutComponent: Layout,
        topBarComponent: TopBar,
        machineComponent: Machine,
    };

    public navigate = (path: keyof RootStackParamList) => {
        const routeExists = navigationRef.getRootState()?.routeNames.includes(path);

        if (routeExists) {
            navigationRef.navigate(path);
        } else {
            navigationRef.navigate('NotFound');
        }
    };

    public navigateBack = () => {
        if (navigationRef.isReady() && navigationRef.canGoBack()) {
            navigationRef.goBack();
        }
    };
}
