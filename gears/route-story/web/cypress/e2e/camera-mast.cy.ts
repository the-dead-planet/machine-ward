describe("Route Story camera mast", () => {
    const mast = 'section[aria-label="Camera"]';
    const cameraTracking = `${mast} button[aria-label="Camera tracking"]`;
    const rollToggle = `${mast} button[aria-label="Roll dial"]`;
    const zoom = `${mast} input[type="range"][aria-label="Camera zoom"]`;
    const rotateCameraWithRoute = `${mast} button[aria-label="Rotate camera with route"]`;
    const assertCrossed = (crossed: boolean) => ($button: JQuery<HTMLElement>) => {
        const line = getComputedStyle($button[0], "::before");
        if (crossed) {
            expect(line.backgroundImage).to.contain("linear-gradient").and.contain(getComputedStyle($button[0]).color);
        } else {
            expect(line.content).to.equal("none");
        }
    };
    const drawing = `${mast} svg[data-camera-gimbal]`;
    const numberInput = (axis: string) => `${mast} input[type="number"][aria-label="${axis}"]`;
    const assertFocusInsideMast = ($input: JQuery<HTMLElement>) => {
        const field = $input[0].parentElement!.parentElement!;
        const bounds = field.getBoundingClientRect();
        const mastBounds = field.closest("section")!.getBoundingClientRect();
        const paint = getComputedStyle(field);
        expect(paint.outlineStyle).not.to.equal("none");
        const extent = parseFloat(paint.outlineWidth) + parseFloat(paint.outlineOffset);
        expect(bounds.top - extent).to.be.at.least(mastBounds.top);
        expect(bounds.bottom + extent).to.be.at.most(mastBounds.bottom);
        expect(bounds.left - extent).to.be.at.least(mastBounds.left);
        expect(bounds.right + extent).to.be.at.most(mastBounds.right);
    };

    beforeEach(() => {
        cy.visit("/", {
            onBeforeLoad: (window) => {
                window.localStorage.clear();
                window.localStorage.setItem("cartomancer:map-style", JSON.stringify({ id: "background" }));
                window.localStorage.setItem("application-settings", JSON.stringify({ themeMode: "light" }));
                const matchMedia = window.matchMedia.bind(window);
                cy.stub(window, "matchMedia").callsFake((query: string) => {
                    const media = matchMedia(query);
                    if (query === "(hover: hover)" || query.includes("prefers-reduced-motion")) {
                        Object.defineProperty(media, "matches", { value: true });
                    }
                    return media;
                });
            },
        });
        cy.get(mast, { timeout: 20000 }).should("be.visible").and("have.attr", "data-appearance-mode", "light");
        cy.document().then((document) => document.fonts.ready);
    });

    it("keeps precise controls visible and fits a narrow viewport without blocking empty canvas areas", () => {
        cy.viewport(320, 640);
        cy.get(mast).should(($mast) => {
            const bounds = $mast[0].getBoundingClientRect();
            expect(bounds.left).to.be.at.least(0);
            expect(bounds.right).to.be.at.most(320);
            expect(bounds.width).to.be.lessThan(220);
            expect($mast[0].scrollWidth).to.equal($mast[0].clientWidth);
            expect(getComputedStyle($mast[0]).overflowX).to.equal("hidden");
            const anchor = $mast[0].parentElement!;
            const container = anchor.parentElement!.getBoundingClientRect();
            expect(bounds.top - container.top).to.be.closeTo(6, 0.5);
            expect(container.right - bounds.right).to.be.closeTo(4, 0.5);
            expect(getComputedStyle($mast[0]).padding).to.equal("0px");
            const diagram = $mast[0].querySelector('svg[data-camera-gimbal]')!;
            expect(diagram.parentElement!.getAttribute("data-appearance-mode")).to.equal("dark");
            const boundsOfDrawing = diagram.getBoundingClientRect();
            const pose = diagram.parentElement!;
            const poseBounds = pose.getBoundingClientRect();
            const topRow = pose.parentElement!;
            expect(topRow.previousElementSibling).to.equal(null);
            expect(topRow.nextElementSibling!.getBoundingClientRect().top - topRow.getBoundingClientRect().bottom).to.be.closeTo(6, 0.5);
            expect(boundsOfDrawing.height).to.be.closeTo(boundsOfDrawing.width * 100 / 120, 0.5);
            expect(diagram.querySelector('g[data-axis="cameraPitch"] text')?.textContent).to.equal("0");
            expect(Array.from(diagram.querySelectorAll('g[data-axis="cameraBearing"] text'), (text) => text.textContent))
                .to.deep.equal(["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"]);
            expect(diagram.querySelector('g[data-axis="cameraRoll"]')).to.equal(null);
            const ring = diagram.querySelector('g[data-axis="cameraBearing"] path[data-current]')!;
            const face = diagram.querySelector('polygon[opacity="1"]')!;
            expect(getComputedStyle(face.parentElement!.lastElementChild!).fill).to.equal(getComputedStyle(face).stroke);
            expect(ring.getBoundingClientRect().width).to.be.within(40, 48);
            const element = $mast[0].ownerDocument.elementFromPoint(boundsOfDrawing.right - 2, boundsOfDrawing.top + 2);
            expect(element).not.to.equal(null);
            expect($mast[0].contains(element)).to.equal(false);
            const cameraTrackingBounds = $mast[0].querySelector('button[aria-label="Camera tracking"]')!.getBoundingClientRect();
            const rotateCameraWithRouteBounds = $mast[0].querySelector('button[aria-label="Rotate camera with route"]')!.getBoundingClientRect();
            const rotationBounds = topRow.getBoundingClientRect();
            expect(cameraTrackingBounds.top).to.be.closeTo(rotationBounds.top, 0.5);
            expect(cameraTrackingBounds.left).to.be.closeTo(rotationBounds.left, 0.5);
            expect(cameraTrackingBounds.right + 4).to.be.at.most(poseBounds.left + 0.5);
            expect(rotateCameraWithRouteBounds.left).to.be.closeTo(cameraTrackingBounds.left, 0.5);
            expect(rotateCameraWithRouteBounds.right).to.be.closeTo(cameraTrackingBounds.right, 0.5);
            expect(rotateCameraWithRouteBounds.top).to.be.at.least(cameraTrackingBounds.bottom);
            expect(rotateCameraWithRouteBounds.bottom).to.be.at.most(rotationBounds.bottom + 0.5);
        });
        cy.get('button[aria-label="Camera values"]').should("not.exist");
        cy.get('button[aria-label="Camera preset"]').should("not.exist");
        cy.contains('button', 'Restore defaults').should("not.exist");
        cy.get(numberInput("Pitch")).should("be.visible");
        cy.get(rollToggle).should("not.exist");
        cy.get(numberInput("Roll")).should("not.exist");
        cy.get(rotateCameraWithRoute).should("be.visible").and("have.attr", "aria-pressed", "true");
        cy.get(rotateCameraWithRoute).should("have.attr", "data-appearance-color", "primary");
        cy.get(cameraTracking).find("svg").should("have.length", 2);
        cy.get(rotateCameraWithRoute).find("svg").should("have.length", 2);
        cy.get(cameraTracking).should("have.attr", "data-appearance-color", "primary");
        cy.get(cameraTracking).click().should("have.attr", "aria-pressed", "false");
        cy.get(cameraTracking).should("have.attr", "data-appearance-color", "neutral");
        cy.get(cameraTracking).should(assertCrossed(true));
        cy.get(rotateCameraWithRoute).should("not.exist");
        cy.get(cameraTracking).blur().focus();
        cy.contains('[role="tooltip"]', "Enable camera tracking").should("be.visible").and("contain.text", "During playback and recording, you control the camera position manually. Turn on to follow the current route point automatically.");
        cy.get(numberInput("Pitch")).click().type("35{enter}").should("have.value", "35");
        cy.get(drawing).should("be.visible");
        cy.get(zoom).should("not.exist");
        cy.get(cameraTracking).click().should("have.attr", "aria-pressed", "true");
        cy.get(cameraTracking).should(assertCrossed(false));
        cy.get(rotateCameraWithRoute).should("have.attr", "aria-pressed", "true");
        cy.get(`${mast} input[aria-label="Camera zoom"]`).should("be.enabled");
    });

    it("keeps tracked settings independent and only links orientation with tracking off", () => {
        const compass = 'button[aria-label="Set to North"]';
        const currentZoom = 'button[aria-label^="Zoom to "]';
        const badge = 'span[aria-hidden="true"][data-appearance-color="intel"]';
        cy.get(compass).find(badge).should("not.exist");
        cy.get(currentZoom).find(badge).should("not.exist");
        cy.get(mast).find(badge).should("not.exist");
        cy.get(rotateCameraWithRoute).click();
        cy.get(numberInput("Bearing")).click().type("50{enter}");
        cy.get(numberInput("Pitch")).click().type("30{enter}");
        cy.get(compass).click();
        cy.get(zoom).focus();
        cy.press(Cypress.Keyboard.Keys.END);
        cy.get(currentZoom).should("have.text", "18.0");
        cy.get('button[aria-label="Zoom out"]').click();
        cy.get(currentZoom).should("have.text", "17.0");
        cy.get(zoom).should("have.value", "18");
        cy.get(numberInput("Bearing")).should("have.value", "50");
        cy.get(numberInput("Pitch")).should("have.value", "30");
        cy.get(cameraTracking).click();
        cy.get(currentZoom).find(badge).should("not.exist");
        cy.get(drawing).parent().find(badge).should("be.visible").parent().trigger("mouseover").should("have.css", "cursor", "default");
        cy.contains('[role="tooltip"]', "The compass is linked to camera bearing and pitch.").should("be.visible");
        cy.get(compass).find(badge).should("be.visible");
        cy.get(compass).click();
        cy.get(numberInput("Pitch")).should("have.value", "0");
        cy.get(numberInput("Pitch")).click().type("25{enter}");
        cy.get(numberInput("Bearing")).click().type("50{enter}");
        cy.get(compass).click();
        cy.get(numberInput("Bearing")).should("have.value", "0");
        cy.get(numberInput("Pitch")).should("have.value", "0");
        cy.get(cameraTracking).click();
        cy.get(compass).find(badge).should("not.exist");
        cy.get(rotateCameraWithRoute).should("have.attr", "aria-pressed", "false");
    });

    it("blocks manual navigation during tracked playback with a single notice", () => {
        const notice = '[role="status"]:contains("Camera tracking is active")';
        cy.get('button[aria-label="Play"]').click();
        cy.get('button[aria-label="Pause"]').should("be.visible");
        cy.get('button[aria-label="Pan to whole route at end"]').click({ force: true });
        cy.get(notice).should("be.visible");
        cy.get('[data-testid="map-canvas"] canvas').trigger("wheel", { eventConstructor: "WheelEvent", deltaY: 100, force: true });
        cy.get('button[aria-label="Zoom out"]').click().click();
        cy.get(notice).should("have.length", 1);
        cy.get('button[aria-label="Pause"]').click();
        cy.get(notice).should("not.exist");
    });

    it("accepts manual map rotation during untracked playback", () => {
        cy.get(cameraTracking).click();
        cy.get('button[aria-label="Play"]').click();
        cy.get('button[aria-label="Pause"]').should("be.visible");
        const canvas = '[data-testid="map-canvas"] canvas';
        const mouse = { eventConstructor: "MouseEvent", button: 2, buttons: 2, force: true };
        cy.get(canvas).trigger("mousedown", 300, 240, mouse);
        cy.get(canvas).trigger("mousemove", 400, 240, mouse);
        cy.get(canvas).trigger("mouseup", 400, 240, { ...mouse, buttons: 0 });
        cy.get(numberInput("Bearing")).should("not.have.value", "0");
        cy.get('button[aria-label="Pause"]').click();
        cy.get(numberInput("Bearing")).should("not.have.value", "0");
    });

    it("fits zoom including its step buttons to the full mast at both sizes", () => {
        for (const width of [479, 480]) {
            cy.viewport(width, 740);
            cy.get(mast).should(($mast) => {
                const diagram = $mast[0].querySelector("svg[data-camera-gimbal]")!;
                expect(diagram.getBoundingClientRect().width).to.equal(width === 479 ? 80 : 120);
                expect($mast[0].querySelector('button[aria-label="Camera tracking"]')!.getAttribute("data-size")).to.equal(width === 479 ? "xs" : "sm");
                if (width === 479) {
                    expect(getComputedStyle($mast[0].querySelector("label")!).fontSize).to.equal("9px");
                    expect(getComputedStyle($mast[0].querySelector('input[type="number"]')!).fontSize).to.equal("10px");
                }
                const bounds = $mast[0].getBoundingClientRect();
                const plus = $mast[0].querySelector('button[aria-label="Camera zoom (+)"]')!.getBoundingClientRect();
                const minus = $mast[0].querySelector('button[aria-label="Camera zoom (−)"]')!.getBoundingClientRect();
                const track = $mast[0].querySelector('input[type="range"]')!.getBoundingClientRect();
                expect(plus.top).to.be.closeTo(bounds.top, 0.5);
                expect(plus.right).to.be.at.most(bounds.right);
                expect(minus.right).to.be.at.most(bounds.right);
                expect(track.top).to.be.closeTo(plus.bottom, 0.5);
                expect(track.bottom).to.be.closeTo(minus.top, 0.5);
                expect(minus.bottom).to.be.closeTo(bounds.bottom, 0.5);
                expect(getComputedStyle(diagram.parentElement!).backgroundImage).to.contain("radial-gradient");
            });
        }
    });

    it("restores each angle independently and keeps both controls visible at zero", () => {
        const bearing = `${mast} button[aria-label="Restore defaults: Bearing 0°"]`;
        const pitch = `${mast} button[aria-label="Restore defaults: Pitch 0°"]`;
        cy.get(bearing).should("be.visible").and("be.disabled");
        cy.get(pitch).should("be.visible").and("be.disabled");
        cy.get(numberInput("Bearing")).click().type("50{enter}");
        cy.get(numberInput("Pitch")).click().type("30{enter}");
        cy.get(bearing).click().should("be.disabled");
        cy.get(numberInput("Bearing")).should("have.value", "0");
        cy.get(numberInput("Pitch")).should("have.value", "30");
        cy.get(pitch).click().should("be.disabled");
        cy.get(numberInput("Pitch")).should("have.value", "0");
    });

    it("uses the same pitch value for keyboard adjustment and precise entry", () => {
        cy.get(`${mast} button[aria-label="Pitch"]`).should("not.exist");
        cy.contains(`${mast} label`, /^Pitch$/).should("have.css", "pointer-events", "none");
        cy.contains(`${mast} label`, /^Pitch$/).should(($label) => {
            expect(getComputedStyle($label[0]).textShadow).to.contain(" 0px 1px 0px");
        });
        cy.get(numberInput("Pitch")).focus();
        cy.press(Cypress.Keyboard.Keys.UP);
        cy.press(Cypress.Keyboard.Keys.ENTER);
        cy.get(numberInput("Pitch")).should("have.value", "1").click().type("52{enter}").should("have.value", "52");
        cy.get(numberInput("Pitch")).clear().type("100{enter}").should("have.value", "60");
        cy.get(mast).should(($mast) => {
            const fields = ["Bearing", "Pitch"].map((axis) => $mast[0].querySelector(`input[aria-label="${axis}"]`)!.getBoundingClientRect());
            expect(fields[0].bottom).to.be.at.most(fields[1].top);
            expect(fields[0].right).to.be.closeTo(fields[1].right, 0.5);
            expect(getComputedStyle($mast[0].querySelector('input[aria-label="Pitch"]')!).textAlign).to.equal("right");
        });
    });

    it("shows tooltips, crosses toggles with the keyboard, and keeps zoom at one decimal", () => {
        cy.get(cameraTracking).focus();
        cy.contains('[role="tooltip"]', "Disable camera tracking").should("be.visible").and("contain.text", "During playback and recording, the camera follows the current route point. Turn off to control the camera position manually.");
        cy.get(rotateCameraWithRoute).should("be.enabled").focus().should(assertCrossed(false));
        cy.contains('[role="tooltip"]', 'Stop rotating camera with route').should("be.visible").and("contain.text", "During playback and recording, the camera turns as the route changes direction. Turn off to control its bearing independently of the route.");
        cy.get(rotateCameraWithRoute).blur();
        cy.contains(`${mast} label`, /^Bearing$/).parent().parent().trigger("mouseover");
        cy.contains('[role="tooltip"]', 'When the camera rotates with the route, bearing is an offset from the direction of travel. 0° faces forward, +30° faces 30° to the right of that direction.').should("be.visible");
        cy.contains(`${mast} label`, /^Bearing$/).parent().parent().trigger("mouseout");
        cy.get(numberInput("Bearing")).focus();
        cy.contains('[role="tooltip"]', 'When the camera rotates with the route, bearing is an offset from the direction of travel. 0° faces forward, +30° faces 30° to the right of that direction.').should("be.visible");
        cy.get(numberInput("Bearing")).click().type("30{enter}").should("have.value", "30");
        cy.get(numberInput("Bearing")).parent().parent().should("contain.text", "+");
        cy.get(mast).should(($mast) => {
            const bearing = $mast[0].querySelector<HTMLInputElement>('input[aria-label="Bearing"]')!;
            const pitch = $mast[0].querySelector<HTMLInputElement>('input[aria-label="Pitch"]')!;
            const labelRight = bearing.labels![0].getBoundingClientRect().right;
            expect(getComputedStyle(pitch.labels![0]).textAlign).to.equal("right");
            expect(pitch.labels![0].getBoundingClientRect().right).to.be.closeTo(labelRight, 0.1);
            expect(getComputedStyle(bearing.labels![0]).paddingRight).to.equal("4px");
            expect(bearing.parentElement!.previousElementSibling!.getBoundingClientRect().left).to.be.closeTo(labelRight, 0.1);
        });
        cy.get(rotateCameraWithRoute).click();
        cy.get(numberInput("Bearing")).should("have.value", "30").parent().parent().should("not.contain.text", "+");
        cy.get(numberInput("Bearing")).should("not.have.attr", "aria-description");
        cy.get(rotateCameraWithRoute).should("have.attr", "aria-pressed", "false").and(assertCrossed(true));
        cy.get(rotateCameraWithRoute).should("have.attr", "data-appearance-color", "neutral");
        cy.get(rotateCameraWithRoute).blur().focus();
        cy.contains('[role="tooltip"]', "Rotate camera with route").should("be.visible").and("contain.text", "During playback and recording, you control the camera bearing independently of the route. Turn on to make the camera turn with the route.");
        cy.focused().should("have.attr", "aria-label", "Rotate camera with route");
        cy.press(Cypress.Keyboard.Keys.SPACE);
        cy.get(rotateCameraWithRoute).should("have.attr", "aria-pressed", "true").and(assertCrossed(false));
        cy.contains(`${mast} label`, /^Camera zoom$/).should("not.exist");
        cy.get(zoom).focus();
        cy.press(Cypress.Keyboard.Keys.END);
        cy.get(zoom).should("have.value", "18").and("have.css", "touch-action", "none");
        cy.get(numberInput("Camera zoom")).should("not.exist");
        cy.contains(`${mast} span`, /^18\.0$/).should("have.css", "font-size", "6px");
        cy.press(Cypress.Keyboard.Keys.DOWN);
        cy.contains(`${mast} span`, /^17\.5$/).should("be.visible");
        cy.get(numberInput("Pitch")).focus().should(assertFocusInsideMast);
    });

    it("tabs through rotation controls in visual row order", () => {
        cy.get(rotateCameraWithRoute).focus();
        for (const label of ["Bearing", "Pitch"]) {
            cy.press(Cypress.Keyboard.Keys.TAB);
            cy.focused().should("have.attr", "aria-label", label);
        }
    });

    it("keeps the zoom layout stable across single- and double-digit values", () => {
        cy.get(mast).then(($mast) => {
            const originalBounds = $mast[0].getBoundingClientRect();
            const lens = 'svg[data-camera-gimbal] polygon[opacity="1"]';
            const originalLens = $mast[0].querySelector(lens)!.getBoundingClientRect();
            cy.get(zoom).focus();
            cy.press(Cypress.Keyboard.Keys.HOME);
            cy.contains(`${mast} span`, /^0\.0$/).should("be.visible");
            cy.get(mast).should(($currentMast) => {
                expect($currentMast[0].querySelector(lens)!.getBoundingClientRect().width).to.be.closeTo(originalLens.width, 0.1);
                const bounds = $currentMast[0].getBoundingClientRect();
                expect(bounds.width).to.be.closeTo(originalBounds.width, 0.5);
                expect(bounds.left).to.be.closeTo(originalBounds.left, 0.5);
            });
            cy.press(Cypress.Keyboard.Keys.END);
            cy.contains(`${mast} span`, /^18\.0$/).should("be.visible");
            cy.get(mast).should(($currentMast) => {
                const bounds = $currentMast[0].getBoundingClientRect();
                expect(bounds.width).to.be.closeTo(originalBounds.width, 0.5);
                expect(bounds.left).to.be.closeTo(originalBounds.left, 0.5);
            });
        });
    });

    it("clears the ring highlight when the pointer leaves a focused axis field", () => {
        for (const axis of ["Bearing", "Pitch"]) {
            cy.get(numberInput(axis)).trigger("pointerover", { pointerType: "mouse" }).focus();
            cy.get(`${drawing} g[data-axis="camera${axis}"][data-current="true"]`).should("exist");
            cy.get(numberInput(axis)).trigger("pointerout", { pointerType: "mouse" });
            cy.get(`${drawing} [data-current="true"]`).should("not.exist");
        }
    });

    it("previews a bearing before selecting it and dragging along the ring", () => {
        const ring = `${drawing} g[data-axis="cameraBearing"] ellipse`;
        const preview = `${drawing} g[data-axis="cameraBearing"] polygon[opacity="0.7"]`;
        cy.get<SVGEllipseElement>(ring).should("have.css", "cursor", "pointer");
        cy.get<SVGEllipseElement>(ring).then(([ellipse]) => {
            const matrix = ellipse.getScreenCTM()!;
            const right = new DOMPoint(ellipse.rx.baseVal.value, 0).matrixTransform(matrix);
            const bottom = new DOMPoint(0, ellipse.ry.baseVal.value).matrixTransform(matrix);
            expect(ellipse.ownerDocument.elementFromPoint(right.x, right.y)).to.equal(ellipse);
            const mouse = { pointerType: "mouse", pointerId: 1, clientX: right.x, clientY: right.y, force: true };
            cy.get(ring).trigger("pointermove", mouse);
            cy.get(preview).should("be.visible");
            cy.get(numberInput("Bearing")).should("have.value", "0");
            cy.get(ring).trigger("pointerout", mouse);
            cy.get(preview).should("not.exist");
            cy.get(ring).trigger("pointerdown", { ...mouse, button: 0 });
            cy.get(numberInput("Bearing")).should("have.attr", "aria-valuetext", "135°");
            cy.get(drawing).trigger("pointermove", { ...mouse, clientX: bottom.x, clientY: bottom.y })
                .trigger("pointerup", { ...mouse, clientX: bottom.x, clientY: bottom.y });
            cy.get(numberInput("Bearing")).should("have.value", "225");
            cy.get(numberInput("Pitch")).should("have.value", "0");
        });
    });

    it("keeps the pitch arc passive and allows dragging the handles", () => {
        cy.get(`${drawing} g[data-axis="cameraPitch"] circle`).should("have.css", "cursor", "pointer");
        cy.get<SVGPathElement>(`${drawing} g[data-axis="cameraPitch"] path`).should("have.length", 1).should(($path) => {
            const path = $path[0];
            expect(path.getTotalLength()).to.be.greaterThan(0);
            expect(getComputedStyle(path).pointerEvents).to.equal("none");
            expect(getComputedStyle(path).strokeDasharray).not.to.equal("none");
        });
        cy.get(`${mast} svg g[data-axis="cameraBearing"] circle`).then(($target) => {
            const target = $target[0];
            const bounds = target.getBoundingClientRect();
            const x = bounds.left + bounds.width / 2;
            const y = bounds.top + bounds.height / 2;
            cy.wrap(target).trigger("pointerdown", { pointerId: 1, button: 0, clientX: x, clientY: y });
            cy.get(drawing).should("have.attr", "data-dragging", "true").and("have.css", "cursor", "grabbing");
            cy.get(drawing)
                .trigger("pointermove", { pointerId: 1, clientX: x + 12, clientY: y, force: true })
                .trigger("pointerup", { pointerId: 1, force: true })
                .trigger("lostpointercapture", { pointerId: 1, force: true });
            cy.get(drawing).should("not.have.attr", "data-dragging");
            cy.get(`${drawing} g[data-axis="cameraBearing"] circle`).should("have.css", "cursor", "pointer");
        });
        cy.get(numberInput("Bearing")).should("not.have.value", "0");
        cy.get(numberInput("Pitch")).should("have.value", "0");
    });

    it("keeps a touch drag alive when capture transfers from a compact handle to the drawing", () => {
        cy.viewport(390, 740);
        cy.get(`${drawing} g[data-axis="cameraBearing"] circle`).then(($circle) => {
            const bounds = $circle[0].getBoundingClientRect();
            const touch = {
                pointerId: 1, pointerType: "touch", button: 0, force: true,
                clientX: bounds.left + bounds.width / 2, clientY: bounds.top + bounds.height / 2,
            };
            cy.wrap($circle).trigger("pointerdown", touch).trigger("lostpointercapture", touch);
            cy.get(drawing).should("have.attr", "data-dragging", "true");
            cy.get(drawing).trigger("pointermove", { ...touch, clientX: touch.clientX + 30 });
            cy.get(numberInput("Bearing")).should("not.have.value", "0");
            cy.get(drawing).trigger("pointerup", touch).should("not.have.attr", "data-dragging");
        });
    });

    it("selects the nearest handle when compact targets overlap", () => {
        cy.viewport(390, 740);
        cy.get(numberInput("Bearing")).click().type("45{enter}");
        cy.get(numberInput("Pitch")).click().type("45{enter}");
        for (const axis of ["cameraBearing", "cameraPitch"]) {
            cy.get(`${drawing} g[data-axis="${axis}"] circle`).then(($circle) => {
                const circle = $circle[0];
                const bounds = circle.getBoundingClientRect();
                expect(bounds.width).to.be.at.least(23.9);
                const clientX = bounds.left + bounds.width / 2;
                const clientY = bounds.top + bounds.height / 2;
                const target = circle.ownerDocument.elementFromPoint(clientX, clientY)!;
                cy.wrap(target).trigger("pointerdown", { pointerId: 1, button: 0, clientX, clientY, force: true });
                cy.get(`${drawing} g[data-axis="${axis}"][data-current="true"]`).should("exist");
                cy.get(drawing).trigger("pointerup", { pointerId: 1, force: true });
            });
        }
    });

    it("recovers Bearing after crossing the hub with an off-center grip", () => {
        cy.get<SVGCircleElement>(`${drawing} g[data-axis="cameraBearing"] circle`).then(($circle) => {
            const circle = $circle[0];
            const matrix = circle.getScreenCTM()!;
            const pointer = (scale: number) => {
                const point = new DOMPoint(circle.cx.baseVal.value * scale, circle.cy.baseVal.value * scale).matrixTransform(matrix);
                return { pointerId: 1, clientX: point.x + 3, clientY: point.y, force: true };
            };
            cy.wrap($circle).trigger("pointerdown", { ...pointer(1), button: 0 });
            cy.get(drawing).trigger("pointermove", pointer(0)).trigger("pointermove", pointer(-1));
            cy.get(numberInput("Bearing")).should("have.value", "180");
            cy.get(drawing).trigger("pointermove", pointer(1)).trigger("pointerup", pointer(1));
            cy.get(numberInput("Bearing")).should("have.value", "0");
        });
    });

    it("returns Pitch to the cursor after a full turn outside the available arc", () => {
        cy.get(numberInput("Bearing")).click().type("135{enter}");
        cy.get(numberInput("Pitch")).click().type("45{enter}");
        cy.get<SVGCircleElement>(`${drawing} g[data-axis="cameraPitch"] circle`).then(($circle) => {
            const circle = $circle[0];
            const matrix = circle.getScreenCTM()!;
            const pointer = (x: number, y: number) => {
                const point = new DOMPoint(x, y).matrixTransform(matrix);
                return { pointerId: 1, clientX: point.x, clientY: point.y, force: true };
            };
            const start = pointer(circle.cx.baseVal.value, circle.cy.baseVal.value);
            cy.wrap($circle).trigger("pointerdown", { ...start, button: 0 });
            // At 135° bearing the projected pitch circle runs from straight up toward the left.
            cy.get(drawing).trigger("pointermove", pointer(-60, 0)).trigger("pointermove", pointer(0, 60));
            cy.get(numberInput("Pitch")).should("have.value", "60");
            cy.get(drawing).trigger("pointermove", pointer(60, 0)).trigger("pointermove", pointer(0, -50));
            cy.get(numberInput("Pitch")).should("have.value", "0");
            cy.get(drawing).trigger("pointermove", start).trigger("pointerup", start);
            cy.get(numberInput("Pitch")).should("have.value", "45");
            cy.get(numberInput("Bearing")).should("have.value", "135");
        });
    });

    it("looks down at zero with the pitch thumb above the lens", () => {
        cy.get(rotateCameraWithRoute).click();
        for (const axis of ["Bearing", "Pitch"]) {
            cy.get(numberInput(axis)).click().type("0{enter}");
        }
        cy.get(drawing).should(($drawing) => {
            const bounds = $drawing[0].getBoundingClientRect();
            const lens = $drawing[0].querySelector('polygon[opacity="1"]')!.getBoundingClientRect();
            const compass = $drawing[0].querySelector('g[data-axis="cameraBearing"] path[data-current]')!.getBoundingClientRect();
            const offset = compass.top + compass.height / 2 - (lens.top + lens.height / 2);
            expect(offset).to.be.closeTo(0, 0.5);
            expect(lens.left + lens.width / 2).to.be.closeTo(bounds.left + bounds.width / 2, 0.5);
            const pitch = $drawing[0].querySelector('g[data-axis="cameraPitch"] polygon')!.getBoundingClientRect();
            expect(pitch.bottom).to.be.lessThan(lens.top);
            expect(lens.top + lens.height / 2).to.be.greaterThan(bounds.top + bounds.height / 2);
            const paint = getComputedStyle($drawing[0].querySelector('polygon[opacity="1"]')!);
            expect(paint.stroke).not.to.equal("none");
            expect(paint.stroke).not.to.equal("rgba(0, 0, 0, 0)");
            expect(paint.stroke).not.to.equal(paint.fill);
        });
    });

    it("moves the pitch zero with bearing but not with the pitch thumb", () => {
        const zero = `${drawing} g[data-axis="cameraPitch"] text`;
        cy.get(zero).invoke("attr", "y").then((initial) => {
            cy.get(numberInput("Bearing")).click().type("30{enter}");
            cy.get(zero).should("not.have.attr", "y", initial);
        });
        cy.get(zero).invoke("attr", "y").then((rotated) => {
            cy.get(numberInput("Pitch")).click().type("0{enter}");
            cy.get(zero).should("have.attr", "y", rotated);
        });
    });

    it("keeps the bearing ring fixed while rotating pitch and the camera", () => {
        const axes = ["cameraBearing", "cameraPitch"];
        cy.get(drawing).then(($drawing) => {
            const paths = axes.map((axis) => $drawing[0].querySelector(`g[data-axis="${axis}"] path[data-current]`)!.getAttribute("d"));
            const camera = $drawing[0].querySelector('polygon[opacity="1"]')!.getAttribute("points");
            cy.get(numberInput("Bearing")).click().type("90{enter}");
            cy.get(drawing).should(($rotated) => {
                axes.forEach((axis, index) => {
                    const path = $rotated[0].querySelector(`g[data-axis="${axis}"] path[data-current]`)!.getAttribute("d");
                    expect(path === paths[index]).to.equal(axis === "cameraBearing");
                });
                expect($rotated[0].querySelector('polygon[opacity="1"]')!.getAttribute("points")).not.to.equal(camera);
            });
        });
    });

    it("keeps the same number as a route offset or an absolute bearing", () => {
        cy.get('button[aria-label="Pan to image"]').first().should("exist");
        cy.get(numberInput("Bearing")).click().type("65{enter}");
        const handle = `${drawing} g[data-axis="cameraBearing"] polygon`;
        cy.get(handle).invoke("attr", "transform").then((relative) => {
            cy.get(rotateCameraWithRoute).click();
            cy.get(numberInput("Bearing")).should("have.value", "65");
            cy.get(handle).should("have.attr", "transform", relative);
        });
    });

});
