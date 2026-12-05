describe("Route player alignment", () => {
    beforeEach(() => {
        cy.visit("/", { onBeforeLoad: (window) => window.localStorage.clear() });
        cy.get('button[aria-label="Play"]', { timeout: 20000 }).should("be.visible");
    });

    it("keeps the route and photos on cancel and clears both on confirmed purge", () => {
        const purge = 'button[aria-label="Purge story"]';
        const markers = 'span[role="button"][aria-label*="Image"]';
        const replace = 'button[aria-label="Replace file with GPS tracks"]';
        cy.get(markers, { timeout: 20000 }).should("exist");
        cy.get(purge).click();
        cy.contains('[role="dialog"]', 'This will remove the route and images').within(() => {
            cy.contains('button', 'Cancel').click();
        });
        cy.get(replace).should("be.visible");
        cy.get(markers).should("exist");
        cy.get(purge).click();
        cy.contains('[role="dialog"]', 'This will remove the route and images').within(() => {
            cy.contains('button', 'Purge story').click();
        });
        cy.get(replace).should("not.exist");
        cy.get(markers).should("not.exist");
        cy.get(purge).should("be.disabled");
    });

    it("shows the route file controls above playback in the bottom panel", () => {
        cy.get('button[aria-label="Replace file with GPS tracks"]').should("be.visible").should(($upload) => {
            const panel = $upload[0].closest('[class*="component-header"]')?.parentElement;
            const play = panel?.querySelector('button[aria-label="Play"]');
            expect(play, "Play in the same panel").to.exist;
            expect($upload[0].getBoundingClientRect().bottom).to.be.at.most(play!.getBoundingClientRect().top);
            const uploadIcon = $upload[0].querySelector('[data-appearance-glyph]')!;
            const recordIcon = panel!.querySelector('button[aria-label="Start surveilling"] [data-appearance-glyph]')!;
            const uploadBounds = uploadIcon.getBoundingClientRect();
            const recordBounds = recordIcon.getBoundingClientRect();
            expect(uploadBounds.left + uploadBounds.width / 2).to.be.closeTo(recordBounds.left + recordBounds.width / 2, 1);
        });
    });

    it("renames the route on Enter without resetting the slider and discards canceled edits", () => {
        const rename = 'button[aria-label="Rename route"]';
        const editor = 'input[aria-label="Rename route"]';
        const slider = 'input[aria-label="Slider"]';
        cy.get(slider).focus().type('{rightarrow}').invoke('val').then((progress) => {
            cy.get(rename).click();
            cy.get(rename).should('not.exist');
            cy.get(editor).should('be.focused').clear().type('Evening walk{enter}');
            cy.get(rename).should('be.focused');
            cy.get(slider).should('have.value', progress);
        });
        cy.contains('Evening walk').should('be.visible');
        cy.get(rename).click();
        cy.get(editor).clear().type('Canceled{esc}');
        cy.get(rename).should('be.focused');
        cy.get(rename).click();
        cy.get(editor).should('have.value', 'Evening walk').clear().type('Also canceled').blur();
        cy.get(editor).should('not.exist');
        cy.get(rename).should('be.visible').and('not.be.focused');
        cy.contains('Evening walk').should('be.visible');
    });

    it("anchors the layer styling popup to the bottom-right of its map tool", () => {
        const styling = 'button[aria-label="Open layer aesthetic options"]';
        const stylingDialog = '[role="dialog"][aria-label="Open layer aesthetic options"]';

        cy.get(styling).click();
        cy.get(styling).then(($trigger) => {
            const triggerBounds = $trigger[0].getBoundingClientRect();
            cy.get(stylingDialog).should("be.visible").should(($popup) => {
                const popupBounds = $popup[0].getBoundingClientRect();
                expect(popupBounds.left).to.be.closeTo(triggerBounds.right, 1);
                expect(popupBounds.top).to.be.closeTo(triggerBounds.bottom, 1);
            });
        });
    });

    it("updates the recording estimate from the bottom panel and keeps pacing icon-only", () => {
        const summary = '[role="group"][aria-label="Timing"]';
        const totalOutput = 'output[aria-label="Estimated recording duration"]';
        cy.get('button[aria-label="Hide image markers"]').should('not.exist');
        cy.get(summary).invoke('text').should('match', /30s.*×\s*3s/s);
        cy.contains(`${summary} [tabindex="0"]`, '30s').focus();
        cy.contains('[role="tooltip"]', /^Route playback duration$/).should('be.visible');
        const routeIncrease = 'Increase route playback duration by 1s';
        cy.get(summary).find(`button[aria-label="${routeIncrease}"]`).focus().should('be.focused');
        cy.contains('[role="tooltip"]', routeIncrease).should('be.visible');
        cy.get(summary).find(`button[aria-label="${routeIncrease}"]`).click();
        cy.get(summary).should('contain.text', '31s');
        cy.get(summary).find('button[aria-label="Decrease image pause duration by 1s"]').click();
        cy.get(summary).invoke('text').should('match', /×\s*2s/);
        cy.get(summary).find(totalOutput).invoke('text').should('match', /^0min \d+s$/);
        const pacing = 'button[aria-label^="Playback pacing:"]';
        cy.get(`[class*="component-header"] ${pacing}`).should('not.exist');
        cy.get(pacing).should(($constant) => {
            expect($constant.attr('aria-label')).to.equal('Playback pacing: Constant');
            expect($constant.text().trim()).to.equal('');
        }).then(($constant) => {
            const width = $constant[0].getBoundingClientRect().width;
            cy.wrap($constant).focus();
            cy.contains('[role="tooltip"]', 'Change playback pacing').should('be.visible');
            cy.wrap($constant).click();
            cy.get('[role="option"][aria-label="Timeline"]').should(($option) => {
                expect($option.text().trim()).to.equal('');
            }).click();
            cy.get(pacing).should(($timeline) => {
                expect($timeline.attr('aria-label')).to.equal('Playback pacing: Timeline');
                expect($timeline.text().trim()).to.equal('');
                expect($timeline[0].getBoundingClientRect().width).to.equal(width);
            });
        });
    });

    it("locks pacing while the route is playing and unlocks it after pause", () => {
        const pacing = 'button[aria-label^="Playback pacing:"]';
        cy.get(pacing).should('be.enabled');
        cy.get('button[aria-label="Play"]').click();
        cy.get(pacing).should('be.disabled');
        cy.get('button[aria-label="Pause"]').click();
        cy.get(pacing).should('be.enabled');
    });

    it("repeats duration steps while held and stops on release", () => {
        const increase = 'button[aria-label="Increase route playback duration by 1s"]';
        const pause = 'button[aria-label="Increase image pause duration by 1s"]';
        const summary = '[role="group"][aria-label="Timing"]';
        cy.get(summary).invoke('text').should('match', /30s.*×\s*3s/s);
        cy.get(summary).find('output', { timeout: 20000 }).should('have.text', '0min 51s');
        cy.document().then((document) => document.fonts.ready);
        const positions: number[] = [];
        cy.get(`${increase}, ${pause}`).then(($buttons) => {
            positions.push(...Array.from($buttons, (button) => button.getBoundingClientRect().left));
        });
        cy.clock(0, ['setTimeout', 'clearTimeout']);
        cy.get(increase).trigger('pointerdown', { eventConstructor: 'PointerEvent', button: 0 });
        cy.get(summary).should('contain.text', '31s');
        cy.tick(500);
        cy.get(summary).should('contain.text', '33s');
        cy.get(`${increase}, ${pause}`).should(($buttons) => {
            expect($buttons).to.have.length(2);
            $buttons.each((index, button) => {
                expect(button.getBoundingClientRect().left).to.be.closeTo(positions[index], 1);
            });
        });
        cy.get(increase).trigger('pointerup', { eventConstructor: 'PointerEvent', button: 0 });
        cy.tick(1000);
        cy.get(summary).should('contain.text', '33s');
    });

    it("keeps the last marker readout inside the player without horizontal scrolling", () => {
        cy.viewport(320, 640);
        const markers = 'span[role="button"][aria-label*="Image"]';
        cy.get('output[aria-label="Estimated recording duration"]', { timeout: 20000 }).should('have.text', '0min 51s');
        cy.get(markers).last().focus();
        cy.focused().siblings('[class*="drag-readout"]').should(($readout) => {
            const readout = $readout[0];
            const panel = readout.closest<HTMLElement>('[class*="component"]')!;
            const bounds = readout.getBoundingClientRect();
            expect(bounds.right).to.be.at.most(panel.getBoundingClientRect().right);
            expect(panel.scrollWidth).to.equal(panel.clientWidth);
        });
    });

    it("fits the slider captions above the secondary panel on a short phone viewport", () => {
        cy.viewport(412, 700);
        cy.get('output[aria-label="Estimated recording duration"]', { timeout: 20000 }).should('have.text', '0min 51s');
        cy.document().then((document) => document.fonts.ready);
        cy.get('[class*="player-slider-labels-module---container---"]').should(($captions) => {
            const captions = $captions[0];
            const panel = captions.closest<HTMLElement>('[class*="machine-module---component---"]')!;
            const secondary = captions.ownerDocument.querySelector('[class*="secondary-bottom-toolbar"]')!;
            const captionsBottom = captions.getBoundingClientRect().bottom;
            expect(captionsBottom, 'captions above the secondary panel').to.be.at.most(secondary.getBoundingClientRect().top);
            expect(captionsBottom, 'captions within the player').to.be.at.most(panel.getBoundingClientRect().bottom);
            expect(panel.scrollHeight, 'no vertical scrollbar').to.equal(panel.clientHeight);
        });
    });

    it("aligns the real wide-layout slider track with the Play/Pause icon center", () => {
        cy.viewport(1100, 800);
        cy.get('input[aria-label="Slider"]')
            .siblings('[aria-hidden="true"]')
            .should(($track) => {
                const track = $track[0].getBoundingClientRect();
                const play = $track[0].ownerDocument
                    .querySelector('button[aria-label="Play"] [data-appearance-glyph]')!
                    .getBoundingClientRect();
                expect(Math.abs(track.top + track.height / 2 - play.top - play.height / 2)).to.be.lessThan(1);
            });
    });

    it("keeps the pacing dropdown in the player next to the transport controls", () => {
        for (const width of [600, 1100]) {
            cy.viewport(width, 800);
            cy.get('button[aria-label^="Playback pacing:"]').should(($pacing) => {
                const player = $pacing[0].closest('[class*="player-module---player---"]')!;
                const play = player.querySelector('button[aria-label="Play"]')!;
                const pacingBounds = $pacing[0].getBoundingClientRect();
                expect(play.getBoundingClientRect().right).to.be.at.most(pacingBounds.left);
                expect(pacingBounds.right).to.be.at.most(player.getBoundingClientRect().right);
                const track = player.querySelector('input[aria-label="Slider"]')!.parentElement!
                    .querySelector(':scope > [aria-hidden="true"]')!;
                const total = player.ownerDocument.querySelector('output[aria-label="Estimated recording duration"]')!;
                expect(total.getBoundingClientRect().right).to.be.closeTo(track.getBoundingClientRect().right, 1);
                const header = player.ownerDocument.querySelector('[class*="component-header"]')!;
                expect(header.contains(total)).to.equal(width === 1100);
                if (width === 600) {
                    const timing = total.closest('[role="group"]')!.parentElement!;
                    const markerTop = player.querySelector('button[aria-label="Pan to image"]')!;
                    const marker = player.querySelector('[role="button"][aria-label*="Image"]')!;
                    const captions = timing.nextElementSibling!.nextElementSibling!;
                    const timingBounds = timing.getBoundingClientRect();
                    expect(timingBounds.top).to.be.at.least(play.getBoundingClientRect().bottom);
                    const gapAbove = markerTop.getBoundingClientRect().top - timingBounds.bottom;
                    const gapBelow = captions.getBoundingClientRect().top - marker.getBoundingClientRect().bottom;
                    expect(gapAbove).to.be.greaterThan(0);
                    expect(gapAbove).to.be.closeTo(gapBelow + 4, 1);
                }
            });
        }
    });

    it("aligns pacing, Play/Pause, and recording controls without overlap on narrow screens", () => {
        cy.get('button[aria-label="Application menu"]').click();
        cy.get('[role="menu"] [role^="menuitem"]').first().click();
        cy.get('input[aria-labelledby="individuator-debug-mode-label"]').check({ force: true });
        cy.get('[role="dialog"]')
            .contains("button", /^Save$/)
            .click();
        for (const width of [320, 600]) {
            cy.viewport(width, 640);
            cy.get('button[aria-label="Play"]').should(($play) => {
                const button = $play[0];
                const play = button.getBoundingClientRect();
                const row = button.parentElement!.getBoundingClientRect();
                expect(Math.abs(play.left + play.width / 2 - row.left - row.width / 2)).to.be.lessThan(1);
                const pacing = button.parentElement!.querySelector('button[aria-label^="Playback pacing:"]')!.getBoundingClientRect();
                expect(pacing.top + pacing.height / 2).to.be.closeTo(play.top + play.height / 2, 1);
                const recordingIcons = button.previousElementSibling!.querySelectorAll("[data-appearance-glyph]");
                expect(recordingIcons.length).to.equal(3);
                for (const icon of recordingIcons) {
                    const bounds = icon.getBoundingClientRect();
                    expect(bounds.right).to.be.at.most(play.left);
                    expect(Math.abs(bounds.top + bounds.height / 2 - play.top - play.height / 2)).to.be.lessThan(1);
                }
            });
        }
    });

    it("keeps extracted slider markers keyboard-selectable", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 }).first()
            .focus()
            .trigger("keydown", { key: "Enter", force: true });
        cy.get('span[role="button"][aria-label*="Image"]').first().should("have.attr", "aria-pressed", "true");
        cy.get('span[role="button"][aria-label*="Image"]').first().should(($marker) => {
            const marker = $marker[0];
            const view = marker.ownerDocument.defaultView!;
            const paint = marker.ownerDocument.createElement("span");
            marker.append(paint);
            try {
                paint.style.color = "var(--color-tertiary-800)";
                expect(view.getComputedStyle(marker).backgroundColor).to.equal(view.getComputedStyle(paint).color);
                expect(view.getComputedStyle(marker, "::after").backgroundColor).to.equal(view.getComputedStyle(paint).color);
                paint.style.color = "var(--color-tertiary-500)";
                expect(view.getComputedStyle(marker).borderLeftColor).to.equal(view.getComputedStyle(paint).color);
                expect(view.getComputedStyle(marker, "::after").borderColor).to.equal(view.getComputedStyle(paint).color);
            } finally {
                paint.remove();
            }
        });
        cy.get('input[aria-label="Slider"]').focus();
        cy.get('span[role="button"][aria-pressed="true"]').siblings('span')
            .should("be.visible")
            .invoke("text").should("match", /^\d+% · .* (km|mi)/);
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .trigger("keydown", { key: " ", force: true });
        cy.get('span[role="button"][aria-label*="Image"]').first().should("have.attr", "aria-pressed", "false");
        cy.get('span[role="button"][aria-label*="Image"]').first().siblings('span').should("not.exist");
    });

    it("releases focus on pointer deselection but keeps it on keyboard deselection", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 }).first().then(($marker) => {
            cy.stub($marker[0], "setPointerCapture");
        });
        cy.get('span[role="button"][aria-label*="Image"]').first().click("bottom")
            .should("have.attr", "aria-pressed", "true")
            .and("be.focused");
        cy.get('span[role="button"][aria-label*="Image"]').first().click("bottom")
            .should("have.attr", "aria-pressed", "false")
            .and("not.be.focused");
        cy.get('span[role="button"][aria-label*="Image"]').first().trigger("mouseout", "bottom", { force: true })
            .siblings('span').should("not.exist");
        cy.get('span[role="button"][aria-label*="Image"]').first().focus()
            .trigger("keydown", { key: "Enter", force: true })
            .should("have.attr", "aria-pressed", "true")
            .trigger("keydown", { key: " ", force: true })
            .should("have.attr", "aria-pressed", "false")
            .and("be.focused");
    });

    it("moves the selected marker with arrows without using the focused element or the slider", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 })
            .filter((_index, marker) => parseFloat(marker.parentElement!.style.left) < 90)
            .should("have.length.at.least", 1)
            .first().focus()
            .trigger("keydown", { key: "Enter", force: true }).blur()
            .should("have.attr", "aria-pressed", "true");
        cy.get('span[role="button"][aria-pressed="true"]').then(($marker) => {
            const before = parseFloat($marker.parent()[0].style.left);
            cy.get('input[aria-label="Slider"]').invoke("val").then((sliderValue) => {
                cy.get("body").trigger("keydown", { key: "ArrowRight", ctrlKey: true });
                cy.get('span[role="button"][aria-pressed="true"]').should($current => {
                    expect(parseFloat($current.parent()[0].style.left)).to.be.closeTo(before + 1, 0.001);
                }).then(($current) => {
                    const afterRight = parseFloat($current.parent()[0].style.left);
                    cy.get("body").trigger("keydown", { key: "ArrowLeft" });
                    cy.get('span[role="button"][aria-pressed="true"]').should($afterLeft => {
                        expect(parseFloat($afterLeft.parent()[0].style.left)).to.be.lessThan(afterRight);
                    });
                });
                cy.get('input[aria-label="Slider"]').invoke("val").should("equal", sliderValue);
            });
        });
    });

    it("leaves native inputs and the real color picker in control of their arrows", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 }).first()
            .focus()
            .trigger("keydown", { key: "Enter", force: true })
            .should("have.attr", "aria-pressed", "true")
            .then(($marker) => {
                const before = $marker.parent()[0].style.left;
                cy.get('input[aria-label="Slider"]').focus()
                    .trigger("keydown", { key: "ArrowRight", ctrlKey: true });
                cy.get('span[role="button"][aria-pressed="true"]').should($selected => {
                    expect($selected.parent()[0].style.left).to.equal(before);
                });
                cy.get('button[aria-label="Open layer aesthetic options"]').click();
                cy.get('[role="dialog"] button[aria-label^="Color:"]').first().click();
                cy.get('[role="slider"][aria-label$="saturation and brightness"]').focus()
                    .then(($ramp) => {
                        const saturation = Number($ramp.attr("aria-valuenow"));
                        cy.wrap($ramp).trigger("keydown", { key: saturation > 0 ? "ArrowLeft" : "ArrowRight" });
                        cy.get('[role="slider"][aria-label$="saturation and brightness"]').should($updated => {
                            expect(Number($updated.attr("aria-valuenow"))).not.to.equal(saturation);
                        });
                    });
                cy.get('span[role="button"][aria-pressed="true"]').should($selected => {
                    expect($selected.parent()[0].style.left).to.equal(before);
                });
            });
    });

    it("keeps markers behind the slider while their exposed thumbs remain interactive", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 })
            .first()
            .should(($marker) => {
                const marker = $marker[0];
                const bounds = marker.getBoundingClientRect();
                const range = marker.ownerDocument.querySelector('input[aria-label="Slider"]')!;
                const track = range.getBoundingClientRect();
                const centerX = bounds.left + bounds.width / 2;
                expect(marker.ownerDocument.elementFromPoint(centerX, track.top + track.height / 2), "the slider receives pointers at the crossing").to.equal(range);
                expect(marker.ownerDocument.elementFromPoint(centerX, bounds.bottom - 4), "the marker thumb remains reachable below the slider").to.equal(marker);
            });
        cy.document().then((document) => {
            cy.get('span[role="button"][aria-label*="Image"]').first()
                .trigger("mouseover", "bottom", { eventConstructor: "MouseEvent", relatedTarget: document.body });
        });
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .invoke("attr", "class").should("match", /highlight/);
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .siblings('span').should(($readout) => {
                expect($readout.text()).to.match(/^\d+% · .* (km|mi)/);
                const readout = $readout[0].getBoundingClientRect();
                const icon = $readout[0].parentElement!.querySelector("button")!.getBoundingClientRect();
                const lane = $readout[0].parentElement!.closest('[class*="slider-markers---"]')!.getBoundingClientRect();
                const centeredLeft = icon.left + (icon.width - readout.width) / 2;
                const expectedLeft = Math.max(lane.left, Math.min(centeredLeft, lane.right - readout.width));
                expect(Math.abs(readout.left - expectedLeft)).to.be.lessThan(1);
                expect(readout.bottom).to.be.at.most(icon.top);
            });
        cy.get('[role="tooltip"]').should("not.exist");
        cy.document().then((document) => {
            cy.get('span[role="button"][aria-label*="Image"]').first()
                .trigger("mouseout", "bottom", { eventConstructor: "MouseEvent", relatedTarget: document.body });
        });
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .invoke("attr", "class").should("not.match", /highlight/);
        cy.get('span[role="button"][aria-label*="Image"]').first().siblings('span').should("not.exist");
        cy.get('input[aria-label="Slider"]').should(($range) => {
            const input = $range[0];
            const bounds = input.getBoundingClientRect();
            const hasReachableTrack = Array.from({ length: 9 }, (_, index) => (index + 1) / 10)
                .some((fraction) => input.ownerDocument.elementFromPoint(bounds.left + bounds.width * fraction, bounds.top + bounds.height / 2) === input);
            expect(hasReachableTrack, "the range remains pointer-accessible between markers").to.equal(true);
        });
    });

    it("centers the live drag readout above the pan-to icon and removes it on cancellation", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 }).first().then(($marker) => {
            const marker = $marker[0].getBoundingClientRect();
            const track = $marker[0].parentElement!.parentElement!.getBoundingClientRect();
            cy.stub($marker[0], "setPointerCapture");
            cy.wrap($marker).trigger("pointerdown", "bottom", { button: 0, clientX: marker.left, clientY: marker.bottom - 4 });
            cy.get("body").trigger("pointermove", { clientX: marker.left - 10, clientY: marker.top });
            cy.get("body").trigger("pointermove", { clientX: track.left + track.width / 2, clientY: marker.top });
        });
        cy.get('[inert] > span').first().should(($readout) => {
            expect($readout.text()).to.match(/^50% · /);
            const readout = $readout[0].getBoundingClientRect();
            const icon = $readout[0].parentElement!.querySelector("button")!.getBoundingClientRect();
            expect(Math.abs(readout.left + readout.width / 2 - icon.left - icon.width / 2)).to.be.lessThan(1);
            expect(readout.bottom).to.be.at.most(icon.top);
        });
        cy.get('input[aria-label="Slider"]').should("have.css", "cursor", "grabbing");
        cy.get("body").trigger("pointercancel");
        cy.get('[inert] > span').should("not.exist");
        cy.get('input[aria-label="Slider"]').should("have.css", "cursor", "pointer");
    });

    it("highlights the linked marker while its pan-to icon is hovered or focused", () => {
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 }).first().parent()
            .find('button[aria-label="Pan to image"]').as("panIcon");
        cy.get("@panIcon").trigger("mouseover");
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .should("have.attr", "aria-pressed", "false")
            .invoke("attr", "class").should("match", /highlight/);
        cy.get("@panIcon").trigger("mouseout");
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .invoke("attr", "class").should("not.match", /highlight/);
        cy.get("@panIcon").focus();
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .invoke("attr", "class").should("match", /highlight/);
        cy.get("@panIcon").blur();
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .invoke("attr", "class").should("not.match", /highlight/);
    });
});
