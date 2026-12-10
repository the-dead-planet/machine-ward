import { expect } from 'chai';
import { describe, it } from 'mocha';
import { ToolsStation } from '../../src/machine-ward/tools-station/tools-station';

describe('Tool popup visibility', () => {
    it('orders toolbar tuning contributions and ignores cleanup from a replaced gear', () => {
        const station = new ToolsStation<unknown>();
        const seen: string[][] = [];
        const subscription = station.toolbarTuningContributions$.subscribe((entries) => seen.push(entries.map(({ title }) => title.t)));
        const gear = {
            id: 'gear:camera',
            side: 'right' as const,
            title: { n: 'gear', t: 'old camera' },
            contentComponent: () => null,
        };

        try {
            const removeOld = station.registerToolbarTuning(gear);
            const removeBuiltIn = station.registerToolbarTuning({ ...gear, id: 'app:gauges', title: { n: 'app', t: 'gauges' }, order: 0 });
            const removeNew = station.registerToolbarTuning(gear);
            removeOld();
            expect(seen.at(-1)).to.deep.equal(['gauges', 'old camera']);
            removeNew();
            expect(seen.at(-1)).to.deep.equal(['gauges']);
            removeBuiltIn();
            expect(seen.at(-1)).to.deep.equal([]);
        } finally {
            subscription.unsubscribe();
            station.cleanUp();
        }
    });

    it('registers independently of opening and keeps only one popup active', () => {
        const station = new ToolsStation<unknown>();
        let activeId: string | null = null;
        const closed: string[] = [];
        const subscription = station.activeToolPopup$.subscribe((active) => {
            activeId = active?.id ?? null;
        });
        const register = (id: string) => station.addToolPopup(id, {
            title: { n: 'test', t: id },
            contentComponent: () => null,
            onClose: () => { closed.push(id); },
        });

        try {
            register('first');
            expect(activeId).to.equal(null);
            station.openToolPopup('first');
            register('second');
            expect(activeId).to.equal('first');
            expect(closed).to.deep.equal([]);

            station.openToolPopup('second');
            station.closeToolPopup('first');
            expect(activeId).to.equal('second');
            expect(closed).to.deep.equal(['first']);

            station.removeToolPopup('second');
            expect(activeId).to.equal(null);
            expect(closed).to.deep.equal(['first', 'second']);
            station.openToolPopup('first');
            expect(activeId).to.equal('first');
        } finally {
            subscription.unsubscribe();
            station.cleanUp();
        }
    });
});
