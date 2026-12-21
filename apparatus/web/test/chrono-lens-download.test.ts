import { expect } from "chai";
import { it } from "mocha";
import { mock } from "node:test";
import { Individuator, SignaliumBureau } from "@apparatus";
import { WebChronoLens } from "../src/chrono-lens/chrono-lens";

it("suggests the VoyageLog filename and keeps the recording URL alive for the download manager", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, "document");
    const timer = mock.method(globalThis, "setTimeout", () => ({} as ReturnType<typeof setTimeout>));
    const createUrl = mock.method(URL, "createObjectURL", () => "blob:recording");
    const revokeUrl = mock.method(URL, "revokeObjectURL", () => {});
    let clickedName = "";
    let clickedUrl = "";
    let removed = false;
    const anchor = {
        id: "",
        style: "",
        href: "",
        download: "",
        click: () => {
            clickedName = anchor.download;
            clickedUrl = anchor.href;
        },
    };
    Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
            createElement: () => anchor,
            body: {
                appendChild: () => {},
                removeChild: () => { removed = true; },
            },
        },
    });

    try {
        const lens = new WebChronoLens(new Individuator(false));
        Object.assign(lens, { chunks: [new Blob(["recorded video"], { type: "video/webm" })] });
        await lens.download({ addNotice: () => {} } as unknown as SignaliumBureau);

        expect(clickedName).to.match(/^VoyageLog.+\.webm$/);
        expect(clickedUrl).to.equal("blob:recording");
        expect(removed).to.equal(true);
        expect(revokeUrl.mock.calls).to.have.length(0);
        expect(timer.mock.calls).to.have.length(1);
        expect(timer.mock.calls[0].arguments[1]).to.equal(40_000);
        const cleanup = timer.mock.calls[0].arguments[0] as () => void;
        cleanup();
        expect(revokeUrl.mock.calls[0].arguments[0]).to.equal("blob:recording");
    } finally {
        timer.mock.restore();
        createUrl.mock.restore();
        revokeUrl.mock.restore();
        if (documentDescriptor) {
            Object.defineProperty(globalThis, "document", documentDescriptor);
        } else {
            Reflect.deleteProperty(globalThis, "document");
        }
    }
});
