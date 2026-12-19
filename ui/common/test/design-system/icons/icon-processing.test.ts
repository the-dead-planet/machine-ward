import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { processIcons, readIconPage } from '../../../src/design-system/icons/svg/noun-project/process-icons';
import { RegistryEntry } from '../../../src/design-system/icons/svg/noun-project/model';

const rawIcon = (creator: string): string =>
    `<svg xmlns="http://www.w3.org/2000/svg"><path fill="black" d="M0 0h10v10H0z"/><text>Created by ${creator} from Noun Project</text></svg>`;
const attributionLicense = { license: 'CC BY 3.0' };

describe('Icon processing', function () {
    this.timeout(10000);

    let directory: string;

    beforeEach(() => {
        directory = fs.mkdtempSync(path.join(os.tmpdir(), 'machine-ward-icons-'));
        fs.mkdirSync(path.join(directory, 'raw'));
    });

    afterEach(() => {
        fs.rmSync(directory, { recursive: true, force: true });
    });

    it('updates or appends only the requested icon and preserves unrelated registry entries and outputs', () => {
        fs.writeFileSync(
            path.join(directory, 'raw/first.svg'),
            rawIcon('Alice'),
        );
        fs.writeFileSync(
            path.join(directory, 'raw/second.svg'),
            rawIcon('Bob'),
        );
        processIcons(directory, 'first', attributionLicense);
        processIcons(directory, 'second', attributionLicense);

        const registryFile = path.join(directory, 'icon-registry.json');
        const originalRegistry: RegistryEntry[] = JSON.parse(
            fs.readFileSync(registryFile, 'utf8'),
        );
        expect(originalRegistry.map(({ id }) => id)).to.deep.equal(['first', 'second']);
        fs.writeFileSync(registryFile, JSON.stringify([...originalRegistry].reverse()));
        const secondOutput = fs.readFileSync(
            path.join(directory, 'output/second.svg'),
            'utf8',
        );
        fs.writeFileSync(
            path.join(directory, 'raw/second.svg'),
            'invalid SVG must not be processed',
        );
        fs.writeFileSync(
            path.join(directory, 'raw/first.svg'),
            rawIcon('Carol'),
        );
        processIcons(directory, 'first');

        const updatedRegistry: RegistryEntry[] = JSON.parse(
            fs.readFileSync(registryFile, 'utf8'),
        );
        expect(updatedRegistry).to.deep.equal([
            { ...originalRegistry[0], creator: 'Carol' },
            originalRegistry[1],
        ]);
        expect(
            fs.readFileSync(path.join(directory, 'output/second.svg'), 'utf8'),
        ).to.equal(secondOutput);
        expect(
            fs.readFileSync(path.join(directory, 'output/first.svg'), 'utf8'),
        ).to.include('viewBox="-2 -2.5 14 15"');
        expect(
            fs.readFileSync(path.join(directory, 'output/first.svg'), 'utf8'),
        ).not.to.include('<text');

        fs.writeFileSync(
            path.join(directory, 'raw/middle.svg'),
            rawIcon('Dave'),
        );
        processIcons(directory, 'middle', attributionLicense);
        const appendedRegistry: RegistryEntry[] = JSON.parse(
            fs.readFileSync(registryFile, 'utf8'),
        );
        expect(appendedRegistry.map(({ id }) => id)).to.deep.equal(['first', 'middle', 'second']);
        expect([appendedRegistry[0], appendedRegistry[2]]).to.deep.equal(updatedRegistry);
        expect(appendedRegistry[1]).to.include({
            id: 'middle',
            creator: 'Dave',
        });

        fs.writeFileSync(
            path.join(directory, 'raw/second.svg'),
            rawIcon('Bob'),
        );
        fs.unlinkSync(path.join(directory, 'raw/middle.svg'));
        processIcons(directory);
        expect(JSON.parse(fs.readFileSync(registryFile, 'utf8'))).to.deep.equal(
            appendedRegistry,
        );
    });

    it('centers a paid export and preserves its license and source on later runs', () => {
        fs.writeFileSync(path.join(directory, 'raw/paid.svg'),
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200"><path d="M100 500h800v400H100z"/></svg>');
        const url = 'https://thenounproject.com/icon/paid-123';
        expect(() => processIcons(directory, 'paid', { url })).to.throw('Missing verified creator or license');
        expect(() => processIcons(directory, 'paid', { url: 'https://thenounproject.com.example/icon/paid-123/' }))
            .to.throw('Expected an HTTPS Noun Project icon URL');

        const creatorUrl = 'https://thenounproject.com/creator/alice/';
        processIcons(directory, 'paid', { url, creator: 'Alice', creatorUrl, license: 'Royalty-Free' });
        processIcons(directory, 'paid', { url });
        processIcons(directory);
        const entries: RegistryEntry[] = JSON.parse(fs.readFileSync(path.join(directory, 'icon-registry.json'), 'utf8'));
        expect(entries[0]).to.include({ creator: 'Alice', creatorUrl, url: `${url}/`, license: 'Royalty-Free' });
        const output = fs.readFileSync(path.join(directory, 'output/paid.svg'), 'utf8');
        const [left, top, width, height] = output.match(/viewBox="([^"]+)"/)![1].split(' ').map(Number);
        expect(width).to.equal(height);
        expect(left + width / 2).to.equal(500);
        expect(top + height / 2).to.equal(700);
    });

    it('records the public page metadata without guessing an unrecognized license', async () => {
        const url = 'https://thenounproject.com/icon/paid-123';
        const originalFetch = globalThis.fetch;
        let label = 'Royalty-Free Icon';
        globalThis.fetch = async (target) => {
            expect(target).to.equal(`${url}/`);
            return new Response(`<script type="application/ld+json">{"@type":"ImageObject","creator":{"name":"Alice","url":"https://thenounproject.com/creator/alice/"}}</script><p>PNG &amp; SVG icon formats<br/>${label}</p>`);
        };
        try {
            expect(await readIconPage(url)).to.deep.equal({
                url: `${url}/`,
                creator: 'Alice',
                creatorUrl: 'https://thenounproject.com/creator/alice/',
                license: 'Royalty-Free',
            });
            label = 'Unknown Icon';
            await readIconPage(url).then(
                () => expect.fail('Expected lookup to reject an unknown license'),
                (error: Error) => expect(error.message).to.include('Could not verify the creator and license'),
            );
        } finally {
            globalThis.fetch = originalFetch;
        }
    });

    it('keeps decorated variants at the base icon scale without removing the decoration', () => {
        const base = rawIcon('Alice');
        fs.writeFileSync(path.join(directory, 'raw/base.svg'), base);
        fs.writeFileSync(
            path.join(directory, 'raw/decorated.svg'),
            base.replace(
                '</svg>',
                '<path data-icon-decoration="true" d="M-1 -1L11 11" fill="none" stroke="black" stroke-width="1"/></svg>',
            ),
        );
        processIcons(directory, 'base', attributionLicense);
        processIcons(directory, 'decorated', attributionLicense);
        const original = fs.readFileSync(
            path.join(directory, 'output/base.svg'),
            'utf8',
        );
        const decorated = fs.readFileSync(
            path.join(directory, 'output/decorated.svg'),
            'utf8',
        );
        expect(decorated.match(/viewBox="([^"]+)"/)?.[1]).to.equal(
            original.match(/viewBox="([^"]+)"/)?.[1],
        );
        expect(decorated).to.include('d="M-1 -1L11 11"');
        expect(decorated).not.to.include('data-icon-decoration');
    });

    it('rejects invalid and missing names before writing outputs', () => {
        for (const name of ['', '../first', 'first.svg', 'first/second']) {
            expect(() => processIcons(directory, name)).to.throw(
                'Expected an icon name',
            );
        }
        expect(() => processIcons(directory, 'missing')).to.throw(
            'Icon not found: raw/missing.svg',
        );
        expect(fs.readdirSync(directory)).to.deep.equal(['raw']);
    });

    it('preserves the raw viewBox for artwork with intentional whitespace', () => {
        fs.writeFileSync(
            path.join(directory, 'raw/inset.svg'),
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-icon-preserve-viewbox="true"><path d="M25 25h50v50H25z"/></svg>',
        );
        processIcons(directory, 'inset', { ...attributionLicense, creator: 'Alice' });
        const output = fs.readFileSync(path.join(directory, 'output/inset.svg'), 'utf8');
        expect(output).to.include('viewBox="0 0 100 100"');
        expect(output).to.include('d="M25 25h50v50H25z"');
        expect(output).not.to.include('data-icon-preserve-viewbox');
    });
});
