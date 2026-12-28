import { MachineGear } from "@apparatus";
import { MobileChronoLens, MobileMap } from "@mobile-apparatus";
import { MobileMachineWard } from "./machine-ward";
import NavigateGear from '@thedeadplanet/machine-ward-gears-navigate-mobile'
import RecordRouteGear from '@thedeadplanet/machine-ward-gears-record-route-mobile'
import RouteStoryGear from '@thedeadplanet/machine-ward-gears-route-story-mobile'
import SubmitDataGear from '@thedeadplanet/machine-ward-gears-submit-data-mobile'

const gears: MachineGear<MobileMap, MobileChronoLens>[] = [
    NavigateGear,
    RecordRouteGear,
    RouteStoryGear,
    SubmitDataGear
];

export const machineWard = new MobileMachineWard(gears);
