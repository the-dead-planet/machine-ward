/**
 * Noun Project icon processing utility.
 *
 * This script is original software code belonging to this project
 * and is distributed under the project's licence.
 *
 * The third-party icon assets processed by this script are NOT
 * covered by that licence. Their usage and redistribution are
 * governed by their respective individual licences.
 *
 * See:
 * - ./LICENSES.md
 * - ./icon-registry.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSync, stringify, INode } from "svgson";
import { Resvg, BBox } from "@resvg/resvg-js";
import { RegistryEntry } from "./model";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PADDING_Y = 2.5;
const PADDING_X = 2;
const ICON_SIZE = 24;
const NOUN_PROJECT_URL = 'https://thenounproject.com';
const ICON_URL = /^https:\/\/(?:www\.)?thenounproject\.com(\/icon\/[a-z\d-]+-\d+)\/?$/i;
const CREATOR_URL = /^https:\/\/(?:www\.)?thenounproject\.com(\/creator\/[\w-]+)\/?$/i;
const USAGE = 'Usage: yarn icons [foo-bar [icon-url ["Creator" "License"]]]';

type IconMetadata = Partial<Pick<RegistryEntry, 'creator' | 'creatorUrl' | 'url' | 'license'>>;

export async function readIconPage(url: string): Promise<IconMetadata> {
    const iconPath = url.match(ICON_URL)?.[1];
    if (!iconPath) {
        throw new Error('Expected an HTTPS Noun Project icon URL ending in its numeric icon ID.');
    }
    const canonicalUrl = `${NOUN_PROJECT_URL}${iconPath}/`;
    const response = await fetch(canonicalUrl, { redirect: 'error', signal: AbortSignal.timeout(10_000) });
    if (!response.ok) {
        throw new Error(`Could not read ${canonicalUrl} (HTTP ${response.status}). ${USAGE}`);
    }
    const page = await response.text();
    const creator = [...page.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
        .map((match) => {
            try {
                const entry: { '@type'?: string; creator?: { name?: unknown; url?: unknown } } | null = JSON.parse(match[1]);
                const profile = entry?.creator;
                return entry?.['@type'] === 'ImageObject' && typeof profile?.name === 'string' && profile.name.trim()
                    ? { name: profile.name.trim(), url: typeof profile.url === 'string' ? profile.url : undefined }
                    : undefined;
            } catch {
                return undefined;
            }
        }).find(Boolean);
    const licenseLabel = page.match(/>\s*(Royalty-Free|Public Domain)\s+(?:Icon|License)\s*<(?:\/p>|\/span>|\/div>|\/a>)/i)?.[1];
    const license = licenseLabel?.toLowerCase() === 'public domain' ? 'Public Domain' : licenseLabel;
    if (!creator || !license) {
        throw new Error(`Could not verify the creator and license on ${canonicalUrl}. ${USAGE}`);
    }
    return { url: canonicalUrl, creator: creator.name, creatorUrl: creator.url, license };
}

function applyPadding(bbox: BBox, square: boolean): BBox {
    if (square) {
        const size = Math.max(
            bbox.width * ICON_SIZE / (ICON_SIZE - 2 * PADDING_X),
            bbox.height * ICON_SIZE / (ICON_SIZE - 2 * PADDING_Y),
        );
        return {
            x: bbox.x + (bbox.width - size) / 2,
            y: bbox.y + (bbox.height - size) / 2,
            width: size,
            height: size,
        };
    }
    return {
        x: bbox.x - PADDING_X,
        y: bbox.y - PADDING_Y,
        width: bbox.width + PADDING_X * 2,
        height: bbox.height + PADDING_Y + PADDING_Y,
    };
}

function toViewBox(b: BBox) {
    return `${b.x} ${b.y} ${b.width} ${b.height}`;
}

function extractCreator(ast: INode): string | undefined {
    const chunks: string[] = [];

    function walk(node: INode) {
        if (!node) {
            return;
        };

        if (node.name === "metadata") {
            if (typeof node.value === "string") {
                chunks.push(node.value);
            }
            if (node.children) {
                node.children.forEach(walk);
            }
        }

        if (node.name === "text" || node.name === "tspan") {
            if (typeof node.value === "string") {
                chunks.push(node.value);
            }
        }

        if (typeof node.value === "string") {
            chunks.push(node.value);
        }

        node.children?.forEach(walk);
    }

    walk(ast);

    const full = chunks
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

    const match =
        full.match(/Created\s+by\s+(.+?)\s+from/i) ||
        full.match(/by\s+(.+?)\s+from/i);

    return match?.[1]?.trim();
}

function stripText(node: INode): INode {
    if (!node.children) return node;

    node.children = node.children
        .filter((c) => c.name !== "text")
        .map(stripText);

    return node;
}

function stripColors(node: INode): INode {
    if (node.attributes) {
        const isOutline = node.attributes.fill === "none" && Boolean(node.attributes.stroke);

        delete node.attributes.fill;
        delete node.attributes.stroke;

        if (isOutline) {
            node.attributes.fill = "none";
            node.attributes.stroke = "currentColor";
        }
    }

    node.children?.forEach(stripColors);
    return node;
}

function toSVG(ast: INode) {
    const inner = (ast.children || [])
        .map((c) => stringify(c))
        .join("\n");

    return `<svg xmlns="http://www.w3.org/2000/svg">\n${inner}\n</svg>`;
}

function computeViewBox(svg: string, square: boolean) {
    const resvg = new Resvg(svg);
    const bbox = resvg.getBBox();
    if (!bbox) {
        throw new Error("Could not compute bounding box");
    }
    const padded = applyPadding(bbox, square);

    return toViewBox(padded);
}

export function processIcons(directory: string, iconName?: string, metadata?: IconMetadata): void {
    if (iconName !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(iconName)) {
        throw new Error('Expected an icon name such as foo-bar, without a path or .svg extension.');
    }
    if (metadata && !iconName) {
        throw new Error(USAGE);
    }
    const iconPath = metadata?.url?.match(ICON_URL)?.[1];
    if (metadata?.url !== undefined && !iconPath) {
        throw new Error('Expected an HTTPS Noun Project icon URL ending in its numeric icon ID.');
    }

    const rawDirectory = path.join(directory, 'raw');
    const outputDirectory = path.join(directory, 'output');
    const registryFile = path.join(directory, 'icon-registry.json');
    const files = iconName
        ? [`${iconName}.svg`]
        : fs.readdirSync(rawDirectory).filter(file => file.endsWith('.svg'));
    if (iconName && !fs.existsSync(path.join(rawDirectory, files[0]))) {
        throw new Error(`Icon not found: raw/${iconName}.svg`);
    }
    const previousEntries: RegistryEntry[] = fs.existsSync(registryFile)
        ? JSON.parse(fs.readFileSync(registryFile, 'utf8'))
        : [];
    const registry = new Map(previousEntries.map((entry) => [entry.id, entry]));

    fs.mkdirSync(outputDirectory, { recursive: true });

    for (const file of files) {
        const raw = fs.readFileSync(path.join(rawDirectory, file), 'utf8');
        let ast = parseSync(raw);
        const embeddedCreator = extractCreator(ast);
        const id = path.basename(file, '.svg');
        const previous = registry.get(id);
        const url = iconPath ? `${NOUN_PROJECT_URL}${iconPath}/` : previous?.url;
        const creator = metadata?.creator?.trim() || (previous?.url ? previous.creator : embeddedCreator || previous?.creator);
        const creatorPath = (metadata?.creatorUrl ?? (previous?.creator === creator && previous?.url === url ? previous?.creatorUrl : undefined))
            ?.match(CREATOR_URL)?.[1];
        const license = metadata?.license?.trim() || previous?.license;
        if (!creator || !license || (creator === 'Unknown Artist' && (metadata || !previous))) {
            throw new Error(`Missing verified creator or license for ${file}. ${USAGE}`);
        }

        ast = stripText(ast);
        ast = stripColors(ast);

        const sizingAst: INode = {
            ...ast,
            children: ast.children.filter((node) => node.attributes?.['data-icon-decoration'] !== 'true'),
        };
        const viewBox = ast.attributes['data-icon-preserve-viewbox'] === 'true'
            ? ast.attributes.viewBox
            : computeViewBox(toSVG(sizingAst), !embeddedCreator);
        const coordinates = viewBox?.trim().split(/[\s,]+/).map(Number);
        if (coordinates?.length !== 4 || !coordinates.every(Number.isFinite) || coordinates[2] <= 0 || coordinates[3] <= 0) {
            throw new Error(`Invalid viewBox for ${file}.`);
        }
        for (const node of ast.children) {
            delete node.attributes?.['data-icon-decoration'];
        }
        const baseSvg = toSVG(ast);
        const content = baseSvg.replace(/<svg[^>]*>|<\/svg>/g, '').trim();
        const finalSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n${content}\n</svg>\n`;

        fs.writeFileSync(path.join(outputDirectory, file), finalSvg);

        registry.set(id, {
            id,
            title: id.replace(/-/g, ' '),
            creator,
            creatorUrl: creatorPath ? `${NOUN_PROJECT_URL}${creatorPath}/` : undefined,
            source: 'The Noun Project',
            url,
            license,
        });

        console.info(`✔ ${file} (${creator})`);
    }

    const entries = [...registry.values()].sort((first, second) => first.id.localeCompare(second.id, 'en'));
    fs.writeFileSync(registryFile, JSON.stringify(entries, null, 2));
    console.info('\nDone.');
}

async function main(): Promise<void> {
    const [iconName, url, creator, license, ...extra] = process.argv.slice(2);
    if (extra.length || (creator !== undefined && (!creator.trim() || !license?.trim()))) {
        throw new Error(USAGE);
    }
    const metadata = url === undefined ? undefined : creator === undefined ? await readIconPage(url) : { url, creator, license };
    processIcons(__dirname, iconName, metadata);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    main().catch((error: unknown) => {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    });
}
