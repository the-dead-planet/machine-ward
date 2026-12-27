import { expect } from 'chai';
import { describe, it } from 'mocha';
import { ToolsStation } from '../../src/machine-ward/tools-station/tools-station';

describe('Tool icon updates', () => {
    it('updates a badge without rebuilding the toolbar or changing another tool', () => {
        const station = new ToolsStation<unknown>();
        const tooltip = { n: 'test', t: 'images' };
        const images = station.addToolIcon('images', { placement: 'left', tooltip, badge: { content: 0 } });
        const other = station.addToolIcon('other', { placement: 'right', tooltip });
        let emissions = 0;
        const subscription = station.toolIconsByPlacement$.subscribe((tools) => {
            emissions++;
            expect(tools.find(({ id }) => id === 'images')?.badge$).to.equal(images.badge$);
        });
        expect(images.badge$.value?.content).to.equal(0);
        images.badge$.next({ content: { icon: 'camera', color: 'intel' }, tooltip });
        expect(other.badge$.value).to.equal(undefined);
        expect(emissions).to.equal(1);
        subscription.unsubscribe();
        station.cleanUp();
    });

    it('updates the observed icon without registering the tool again', () => {
        const station = new ToolsStation<unknown>();
        const toolIcon = station.addToolIcon('images', {
            placement: 'left',
            icon: 'visible-icon',
            tooltip: {
                n: 'test',
                t: 'images',
            },
        });
        let registryEmissions = 0;
        let observedIcon: string | undefined;
        const registrySubscription = station.toolIcons$.subscribe(() => { registryEmissions++; });
        const placementSubscription = station.toolIconsByPlacement$.subscribe((tools) => {
            observedIcon = tools[0].icon;
        });

        expect(observedIcon).to.equal('visible-icon');
        toolIcon.icon$.next('hidden-icon');
        expect(observedIcon).to.equal('hidden-icon');
        toolIcon.icon$.next(undefined);
        expect(observedIcon).to.equal(undefined);
        expect(registryEmissions).to.equal(1);
        expect(station.toolIcons$.value.get('images')).to.equal(toolIcon);

        placementSubscription.unsubscribe();
        registrySubscription.unsubscribe();
        station.cleanUp();
    });

    it('excludes hidden tool icons from placement lists until they are shown', () => {
        const station = new ToolsStation<unknown>();
        const tooltip = { n: 'test', t: 'images' };
        const status = station.addToolIcon('map-load-status', {
            placement: 'right',
            tooltip,
            visibility: 'hidden',
            order: 5,
        });
        const addCompass = () => station.addToolIcon('compass', { placement: 'right', tooltip, order: 1 });
        addCompass();
        let visibleIds: string[] = [];
        const subscription = station.toolIconsByPlacement$.subscribe((tools) => {
            visibleIds = station.getToolIconsByPlacement(tools).right.map(({ id }) => id);
        });

        expect(visibleIds).to.deep.equal(['compass']);
        status.visibility$.next('shown');
        station.removeToolIcon('compass');
        expect(visibleIds).to.deep.equal(['map-load-status']);
        addCompass();
        expect(visibleIds).to.deep.equal(['compass', 'map-load-status']);

        subscription.unsubscribe();
        station.cleanUp();
    });
});
