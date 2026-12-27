const playerGroups = ["story-actions", "controls", "layout", "image-markers"] as const;
const selectedGroup: unknown = Cypress.expose("routePlayerGroup");
if (selectedGroup !== undefined && !playerGroups.some((group) => group === selectedGroup)) {
    throw new Error(`Unknown route player group: ${String(selectedGroup)}`);
}

function describePlayerGroup(group: typeof playerGroups[number], cases: () => void) {
    if (selectedGroup !== undefined && selectedGroup !== group) {
        return;
    }

    describe(`Route player: ${group}`, () => {
        beforeEach(() => {
            cy.visit("/", {
                onBeforeLoad: (window) => {
                    window.localStorage.clear();
                    window.localStorage.setItem("cartomancer:map-style", JSON.stringify({ id: "background" }));
                },
            });
            cy.get('button[aria-label="Play"]', { timeout: 20000 }).should("be.visible");
            cy.get('button[aria-label="Replace file with GPS tracks"]', { timeout: 20000 }).should("be.enabled");
        });

        cases();
    });
}

describePlayerGroup("story-actions", () => {
    it("keeps the route and images on cancel and clears both on confirmed purge", () => {
        const purge = 'button[aria-label="Purge story"]';
        const markers = 'span[role="button"][aria-label*="Image"]';
        const replace = 'button[aria-label="Replace file with GPS tracks"]';
        cy.get(markers, { timeout: 20000 }).should("exist");
        cy.get(purge).should(($purge) => {
            const button = $purge[0];
            const header = button.parentElement!;
            const player = header.parentElement!.nextElementSibling!;
            expect(button.getAttribute('data-appearance-color')).to.equal('primary');
            expect(header.getBoundingClientRect().right - button.getBoundingClientRect().right).to.be.closeTo(7, 1);
            expect(button.getBoundingClientRect().bottom).to.be.at.most(player.getBoundingClientRect().top + 1);
        }).click();
        cy.contains('[role="dialog"]', 'This will remove the route and images').within(() => {
            cy.contains('button', 'Cancel').click();
        });
        cy.get(purge).should('be.focused');
        cy.contains('[role="tooltip"]', /^Purge story$/).should('not.exist');
        cy.get(replace).should("be.visible");
        cy.get(markers).should("exist");
        cy.get(purge).click();
        cy.contains('[role="dialog"]', 'This will remove the route and images').within(() => {
            cy.contains('button', 'Purge story').click();
        });
        cy.get(replace).should("not.exist");
        cy.get(markers).should("not.exist");
        cy.get(purge).should("be.disabled");
        cy.get('button[aria-label="Add images"]').should("be.disabled");
    });

    it("keeps rename beside the route name and orders track upload before image upload", () => {
        cy.get('button[aria-label="Replace file with GPS tracks"]').should("be.visible").should(($upload) => {
            const upload = $upload[0];
            const group = upload.parentElement!;
            const images = group.querySelector('button[aria-label="Add images"]')!;
            expect([upload, images].map((button) => button.textContent?.trim()))
                .to.deep.equal(['Upload GPS', 'Upload Images']);
            expect(upload.getBoundingClientRect().right).to.be.at.most(images.getBoundingClientRect().left);
        });
        cy.get('button[aria-label="Rename"]').should(($rename) => {
            const header = $rename[0].closest('[class*="route-inline"], [class*="route-footer"]')!;
            const name = header.querySelector('[title]')!;
            expect($rename[0].getBoundingClientRect().left - name.getBoundingClientRect().right).to.be.within(0, 6);
            expect(header.querySelector('button[aria-label="Purge story"]')).to.be.null;
        });
    });

    it("places image restore before purge and resets a moved marker only after confirmation", () => {
        const restore = 'button[aria-label="Restore automatic image placement"]';
        cy.get(restore, { timeout: 20000 }).should('be.enabled').should(($restore) => {
            const button = $restore[0];
            const purge = button.nextElementSibling!;
            expect(button.textContent?.trim()).to.equal('');
            expect(button.getAttribute('data-appearance-color')).to.equal('primary');
            expect(purge.getAttribute('aria-label')).to.equal('Purge story');
            expect(button.getBoundingClientRect().right).to.be.at.most(purge.getBoundingClientRect().left);
        });
        cy.get('span[role="button"][aria-label*="Image"]')
            .filter((_index, marker) => parseFloat(marker.parentElement!.style.left) < 90)
            .first().focus().trigger('keydown', { key: 'Enter', force: true }).blur();
        const selected = 'span[role="button"][aria-pressed="true"]';
        cy.get(selected).then(($marker) => {
            const original = parseFloat($marker.parent()[0].style.left);
            cy.get('body').trigger('keydown', { key: 'ArrowRight', ctrlKey: true });
            cy.get(selected).should(($moved) => {
                expect(parseFloat($moved.parent()[0].style.left)).to.be.closeTo(original + 1, 0.001);
            });
            cy.get(restore).click();
            cy.contains('[role="dialog"]', 'This will reset any image positions you moved manually.').contains('button', 'Cancel').click();
            cy.get('[role="dialog"]').should('not.exist');
            cy.get(selected).should(($moved) => {
                expect(parseFloat($moved.parent()[0].style.left)).to.be.closeTo(original + 1, 0.001);
            });
            cy.get(restore).click();
            cy.get('[role="dialog"]').contains('button', /^Restore$/).click();
            cy.get(selected).should(($restored) => {
                expect(parseFloat($restored.parent()[0].style.left)).to.be.closeTo(original, 0.001);
            });
        });
    });

    it("renames the route on Enter without resetting the slider and discards canceled edits", () => {
        cy.viewport(390, 844);
        const rename = 'button[aria-label="Rename"]';
        const editor = 'input[aria-label="Rename"]';
        const slider = 'input[aria-label="Slider"]';
        cy.get(slider).focus().type('{rightarrow}').invoke('val').then((progress) => {
            cy.get(rename).click();
            cy.get(rename).should('not.exist');
            cy.get(editor).should(($editor) => {
                const inputBox = $editor[0].closest('[class*="rename-input"]')!;
                const row = inputBox.closest('[class*="route-controls"]')!.getBoundingClientRect();
                expect(inputBox.getBoundingClientRect().right).to.be.closeTo(row.right, 1);
                expect(getComputedStyle($editor[0].closest('[class*="route-file"]')!).paddingLeft).to.equal('0px');
            });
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
        cy.get(rename).click();
        cy.get(editor).clear().type('An extraordinarily long route name that should never widen the bottom panel{enter}');
        cy.get('[class*="machine-module---bottom---"]').should(($toolbar) => {
            const panel = $toolbar[0].querySelector<HTMLElement>('[class*="machine-module---component---"]')!;
            const name = panel.querySelector('[class*="route-file"] [title]')!;
            const button = panel.querySelector('button[aria-label="Rename"]')!;
            expect(panel.scrollWidth).to.equal(panel.clientWidth);
            expect(getComputedStyle(name).textOverflow).to.equal('ellipsis');
            expect(button.getBoundingClientRect().right).to.be.at.most(panel.getBoundingClientRect().right);
        });
    });
});

describePlayerGroup("controls", () => {
    it("shrinks the left map-tool cluster below 480px and keeps the right cluster at medium", () => {
        for (const width of [599, 480, 479]) {
            cy.viewport(width, 800);
            const compact = width < 480;
            for (const { label, size, offset } of [
                { label: 'Open layer aesthetic options', size: compact ? 'md' : 'lg', offset: compact ? -6 : -7 },
                { label: 'Zoom in', size: 'md', offset: 6 },
            ]) {
                cy.get(`button[aria-label="${label}"]`).should(($tool) => {
                    expect($tool.attr('data-size')).to.equal(size);
                    const cluster = $tool[0].closest('[class*="machine-module---icons---"]')!;
                    const window = $tool[0].ownerDocument.defaultView!;
                    expect(window.getComputedStyle(cluster).rowGap).to.equal(size === 'md' ? '4px' : '6px');
                    const offsets = Array.from(cluster.querySelectorAll('button'), (button) => {
                        const transform = window.getComputedStyle(button).transform;
                        return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41;
                    });
                    expect(offsets.some((value) => Math.abs(value - offset) < 0.1), `${label} stagger`).to.be.true;
                });
            }
        }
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

    it("updates timing inputs and shows playback pacing labels and speed hints", () => {
        const summary = '[role="group"][aria-label="Timing"]';
        const estimate = 'output[aria-label="Estimated recording duration"]';
        cy.get('span[role="button"][aria-label*="Image"]').should('exist');
        cy.get(estimate).should('have.text', '00:00:51');
        const routeDuration = 'input[type="number"][aria-label="Route playback duration"]';
        const imagePause = 'input[type="number"][aria-label="Image pause duration"]';
        cy.get(summary).should(($panel) => {
            expect(getComputedStyle($panel[0]).boxShadow).to.include('inset');
            expect($panel.find(`${routeDuration}, ${imagePause}`)).to.have.length(2);
        });
        cy.get(`${routeDuration}, ${imagePause}`).each(($input) => {
            cy.wrap($input).should('have.css', 'text-align', 'right').should(([$fieldInput]) => {
                const field = $fieldInput.closest('[data-appearance-variant="ghost"]')!;
                const prefix = field.querySelector('[tabindex="0"]')!;
                const icon = prefix.querySelector('svg')!;
                const inputColor = getComputedStyle($fieldInput).color;
                expect(getComputedStyle(icon).fill).to.equal(inputColor);
                if ($fieldInput.matches(imagePause)) {
                    expect(getComputedStyle(prefix.querySelector('[class*="image-count"]')!).color).to.equal(inputColor);
                }
            });
        });
        cy.get(routeDuration).should('have.value', '30').click().type('42');
        cy.get(routeDuration).should('have.value', '42');
        cy.get(imagePause).should('have.value', '3').click().type('2');
        cy.get(imagePause).should('have.value', '2');
        cy.get(summary).invoke('text').should('match', /7\s*×/);
        cy.get(estimate).should('have.text', '00:00:56');
        cy.get('input[aria-label^="Estimated map speed"]').invoke('val').then((value) => {
            expect(Number(value)).to.be.greaterThan(0);
        });
        cy.get('[class*="speed-icon"][tabindex="0"]').focus();
        cy.contains('[role="tooltip"]', /Estimated map speed.*px\/s/).should('be.visible');
        cy.get('input[aria-label^="Estimated map speed"]').should(([$input]) => {
            const field = $input.closest('[data-appearance-variant="ghost"]')!;
            const icon = field.querySelector('[class*="speed-icon"] svg')!;
            expect(getComputedStyle(icon).fill).to.equal(getComputedStyle($input).color);
        });
        cy.get(routeDuration).closest('[data-appearance-variant="ghost"]')
            .find('[role="img"][aria-label="Route playback duration"]').focus();
        cy.contains('[role="tooltip"]', 'How long the route animation takes, excluding pauses to show images.').should('be.visible');
        cy.get(imagePause).closest('[data-appearance-variant="ghost"]').contains('[tabindex="0"]', '×').focus();
        cy.contains('[role="tooltip"]', /^Image pause duration$/).should('be.visible');
        cy.get(routeDuration).closest('[class*="footer-controls"]')
            .find('button[aria-label$=" (+)"], button[aria-label$=" (−)"]').should('have.length', 6)
            .each(($button) => {
                cy.wrap($button).focus().should('be.focused');
                cy.get('[role="tooltip"]').should('not.exist');
            });
        const pacing = '[role="radiogroup"][aria-label="Playback pacing"]';
        cy.get(`[class*="component-header"] ${pacing}`).should('not.exist');
        const distance = `${pacing} [role="radio"][aria-label="Distance"]`;
        const time = `${pacing} [role="radio"][aria-label="Time"]`;
        cy.get(distance).should(($button) => expect($button.text().trim()).to.equal('Distance'))
            .should('have.attr', 'aria-checked', 'true');
        cy.get(time).should(($button) => expect($button.text().trim()).to.equal('Time'))
            .should('have.attr', 'aria-checked', 'false');
        cy.get(distance).focus();
        cy.contains('[role="tooltip"]', 'During playback and recording, the route marker moves along the route at a steady speed').should('be.visible');
        cy.press(Cypress.Keyboard.Keys.RIGHT);
        cy.get(time).should('be.focused').and('have.attr', 'aria-checked', 'true');
        cy.get(time).blur().focus();
        cy.contains('[role="tooltip"]', 'During playback and recording, the route marker follows the timing of the original trip').should('be.visible');
        cy.get(distance).should('have.attr', 'aria-checked', 'false');
        cy.get('[class*="speed-icon"][tabindex="0"]').focus();
        cy.contains('[role="tooltip"]', /Playback speed: .+× the recorded speed\. 1× matches the original timing; 2× plays the route twice as fast\./).should('be.visible');
        const timelineSpeed = 'input[aria-label$="× recorded speed."]';
        cy.get(timelineSpeed).click().type('2.4');
        cy.get(routeDuration).should('have.value', '42');
        cy.get(timelineSpeed).type('{enter}').should('have.value', '2.4');
        cy.get(routeDuration).should('not.have.value', '42');
        cy.get('button[aria-label$="× recorded speed. (+)"]').click();
        cy.get(timelineSpeed).should('have.value', '3.4');
        cy.get('button[aria-label$="× recorded speed. (−)"]').click();
        cy.get(timelineSpeed).should('have.value', '2.4');
        cy.get(timelineSpeed).then(($speed) => {
            const initialWidth = $speed[0].getBoundingClientRect().width;
            cy.wrap($speed).click().type('20000').should(($draft) => {
                expect($draft).to.have.value('20000');
                expect($draft[0].getBoundingClientRect().width).to.be.greaterThan(initialWidth);
                expect($draft[0].scrollWidth).to.be.at.most($draft[0].clientWidth);
            });
            cy.wrap($speed).type('{enter}');
        });
        cy.get(timelineSpeed).then(($speed) => {
            const multiplierFor36Seconds = Number($speed.attr('max')) * 3 / 3.6;
            cy.wrap($speed).click().type(`${multiplierFor36Seconds.toFixed(3)}{enter}`);
        });
        cy.get(routeDuration).should('have.value', '4');
        const decreaseDuration = 'button[aria-label="Route playback duration (−)"]';
        cy.get(decreaseDuration).should('be.enabled').click();
        cy.get(routeDuration).should('have.value', '3');
        cy.get(decreaseDuration).should('be.disabled');
        cy.get('button[aria-label$="× recorded speed. (+)"]').should('be.disabled');
    });

    it("explains why pacing is locked during playback and unlocks it after pause", { testTimeout: 30000 }, () => {
        const pacing = '[role="radiogroup"][aria-label="Playback pacing"] [role="radio"]';
        cy.get(pacing).should('be.enabled');
        cy.get('button[aria-label="Play"]').click();
        cy.get(pacing).should('be.disabled');
        cy.get(pacing).first().closest('[tabindex="0"]').focus();
        cy.contains('[role="tooltip"]', 'Stop playback or recording to change playback pacing.').should('be.visible');
        cy.get('button[aria-label="Pause"]').click();
        cy.get(pacing).should('be.enabled');
    });

    it("repeats duration steps while held and stops on release", () => {
        const increase = 'button[aria-label="Route playback duration (+)"]';
        const pause = 'button[aria-label="Image pause duration (+)"]';
        const routeDuration = 'input[aria-label="Route playback duration"]';
        cy.get(routeDuration).should('have.value', '30');
        cy.document().then((document) => document.fonts.ready);
        const positions: number[] = [];
        cy.get(`${increase}, ${pause}`).then(($buttons) => {
            positions.push(...Array.from($buttons, (button) => button.getBoundingClientRect().left));
        });
        cy.clock(0, ['setTimeout', 'clearTimeout']);
        cy.get(increase).trigger('pointerdown', { eventConstructor: 'PointerEvent', button: 0 });
        cy.get(routeDuration).should('have.value', '31');
        cy.tick(500);
        cy.get(routeDuration).should('have.value', '33');
        cy.get(`${increase}, ${pause}`).should(($buttons) => {
            expect($buttons).to.have.length(2);
            $buttons.each((index, button) => {
                expect(button.getBoundingClientRect().left).to.be.closeTo(positions[index], 1);
            });
        });
        cy.get(increase).trigger('pointerup', { eventConstructor: 'PointerEvent', button: 0 });
        cy.tick(1000);
        cy.get(routeDuration).should('have.value', '33');
    });
});

describePlayerGroup("layout", () => {
    it("keeps the last marker readout inside the player without horizontal scrolling", () => {
        cy.viewport(320, 640);
        cy.get('span[role="button"][aria-label*="Image"]', { timeout: 20000 }).last()
            .focus()
            .trigger('keydown', { key: 'Enter', force: true });
        cy.get('[class*="drag-readout"]').should('have.length', 1).should(($readout) => {
            const readout = $readout[0];
            expect(readout.getAttribute('data-appearance-variant')).to.equal('fill-inverse');
            expect(readout.getAttribute('data-appearance-color')).to.equal('tertiary');
            const rows = readout.firstElementChild!.children;
            expect(rows).to.have.length(2);
            const [recordingPosition, routePosition] = rows;
            expect(recordingPosition.textContent).to.match(/^\d{2}:\d{2}:\d{2} · \d+%$/);
            const fields = routePosition.textContent?.split(" · ") ?? [];
            expect(fields).to.have.length(3);
            expect(fields[0]).to.match(/^\d{2}:\d{2}:\d{2}$/);
            expect(routePosition.getBoundingClientRect().top).to.be.at.least(recordingPosition.getBoundingClientRect().bottom);
            const marker = readout.ownerDocument.querySelector('[data-route-image-marker] [aria-pressed="true"]')!;
            const panel = marker.closest<HTMLElement>('[class*="machine-module---component---"]')!;
            expect(readout.parentElement).to.equal(readout.ownerDocument.body);
            const bounds = readout.getBoundingClientRect();
            expect(bounds.right).to.be.at.most(panel.getBoundingClientRect().right);
            expect(bounds.top).to.be.at.least(0);
            expect(panel.scrollWidth).to.equal(panel.clientWidth);
        });
        cy.get('[data-route-image-marker] [aria-pressed="true"]')
            .closest('[class*="machine-module---component---"]').then(([$panel]) => {
                $panel.style.maxHeight = '32px';
                $panel.scrollTop = $panel.scrollHeight;
            });
        cy.get('[class*="drag-readout"]').should('not.be.visible');
    });

    it("fits the slider captions within the player on a short phone viewport", () => {
        cy.viewport(412, 700);
        cy.document().then((document) => document.fonts.ready);
        cy.get('[class*="route-playback-readout-module---container---"]').should(($captions) => {
            const captions = $captions[0];
            const panel = captions.closest<HTMLElement>('[class*="machine-module---component---"]')!;
            const [start, estimate, current] = captions.children;
            const captionBounds = captions.getBoundingClientRect();
            const startBounds = start.getBoundingClientRect();
            const currentBounds = current.getBoundingClientRect();
            expect(start.textContent).to.equal('00:00:00 · 0%');
            const fields = current.textContent?.split(' · ') ?? [];
            expect(fields).to.have.length(3);
            expect(fields[0]).to.match(/^\d{2}:\d{2}:\d{2}$/);
            expect(estimate.textContent).to.equal('00:00:51');
            expect(startBounds.left).to.be.closeTo(captionBounds.left, 1);
            expect(currentBounds.left).to.be.closeTo(captionBounds.left, 1);
            expect(currentBounds.top).to.be.at.least(startBounds.bottom);
            expect(estimate.getBoundingClientRect().right).to.be.closeTo(captionBounds.right, 1);
            expect(captionBounds.bottom, 'captions within the player').to.be.at.most(panel.getBoundingClientRect().bottom);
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

    it("keeps the playback footer legible on narrow and wide layouts", () => {
        cy.document().then((document) => document.fonts.ready);
        for (const width of [320, 599, 600, 767, 768, 1100]) {
            cy.viewport(width, 800);
            cy.get('[role="radiogroup"][aria-label="Playback pacing"]').should(($pacing) => {
                const controls = $pacing[0].closest('[class*="footer-controls"]')!;
                const footer = controls.closest('[class*="playback-bar-module---footer---"]')!;
                const slider = footer.parentElement!.querySelector('input[aria-label="Slider"]')!;
                const pacingBounds = $pacing[0].getBoundingClientRect();
                const footerBounds = footer.getBoundingClientRect();
                const timing = controls.querySelector('[role="group"][aria-label="Timing"]')!;
                const timingBounds = timing.getBoundingClientRect();
                const frameRate = footer.querySelector('button[aria-label="Recording frame rate"]')!;
                const routeName = footer.querySelector('[class*="route-file"]')!;
                expect(frameRate.getAttribute('data-appearance-color')).to.equal('tertiary');
                expect(frameRate.getAttribute('data-appearance-variant')).to.equal('outline');
                expect(frameRate.getBoundingClientRect().height).to.be.closeTo(pacingBounds.height, 1);
                expect(routeName.getBoundingClientRect().left).to.be.closeTo(frameRate.getBoundingClientRect().right, 1);
                expect(getComputedStyle(routeName).paddingLeft).to.equal('6px');
                expect(getComputedStyle(routeName).paddingRight).to.equal('6px');
                const routeTitle = routeName.querySelector('[title]')!;
                expect(getComputedStyle(routeTitle).maxWidth).to.equal('none');
                expect(getComputedStyle(routeTitle).flexGrow).to.equal('0');
                const renameButton = routeName.querySelector('button[aria-label="Rename"]')!;
                expect(renameButton.getBoundingClientRect().left - routeTitle.getBoundingClientRect().right).to.be.closeTo(6, 1);
                const speed = controls.querySelector('input[aria-label^="Estimated map speed"]')!;
                const speedField = speed.closest('[data-appearance-variant="ghost"]')!.firstElementChild!;
                const speedFrame = speed.closest('[data-appearance-variant="outline"][data-appearance-color="tertiary"]')!;
                const compact = width < 600;
                const dividers = controls.querySelectorAll(':scope > hr[aria-orientation="horizontal"]');
                expect(dividers).to.have.length(width < 768 ? 2 : 1);
                const topDivider = dividers[0].getBoundingClientRect();
                expect(topDivider.top).to.be.closeTo(pacingBounds.top, 0.1);
                expect(topDivider.height).to.equal(1);
                if (width >= 768) {
                    const routeControls = frameRate.closest('[class*="route-controls"]')!;
                    expect(Number(getComputedStyle(routeControls).zIndex))
                        .to.be.greaterThan(Number(getComputedStyle(dividers[0]).zIndex));
                }
                if (width < 768) {
                    const bottomDivider = dividers[1].getBoundingClientRect();
                    expect(bottomDivider.bottom).to.be.closeTo(pacingBounds.bottom, 0.1);
                    expect(bottomDivider.height).to.equal(1);
                }
                const options = Array.from($pacing[0].querySelectorAll('[role="radio"]'));
                expect(options.map((option) => option.getAttribute('aria-label'))).to.deep.equal(['Time', 'Distance']);
                expect(options.map((option) => option.textContent?.trim())).to.deep.equal(compact ? ['', ''] : ['Time', 'Distance']);
                expect(options.every((option) => !!option.querySelector('svg'))).to.be.true;
                expect(footerBounds.top).to.be.at.least(slider.getBoundingClientRect().bottom);
                expect(pacingBounds.left, `pacing fits inside the footer at ${width}px`).to.be.at.least(footerBounds.left);
                const increaseButtons = controls.querySelectorAll('button[aria-label$=" (+)"]');
                expect(increaseButtons).to.have.length(3);
                increaseButtons.forEach((increase) => {
                    const decrease = increase.nextElementSibling!;
                    const up = increase.getBoundingClientRect();
                    const down = decrease.getBoundingClientRect();
                    expect(down.top - up.bottom).to.be.closeTo(0, 0.1);
                    expect(up.width).to.be.at.least(16);
                    expect(down.width).to.be.at.least(16);
                    expect(up.height).to.be.closeTo(12, 0.1);
                    expect(down.height).to.be.closeTo(12, 0.1);
                    expect(increase.querySelector('svg')?.getBoundingClientRect().width).to.be.closeTo(10, 0.1);
                    expect(decrease.querySelector('svg')?.getBoundingClientRect().width).to.be.closeTo(10, 0.1);
                });
                expect(controls.querySelector('[role="img"][aria-label="Playback"]')).to.be.null;
                expect(frameRate.getBoundingClientRect().left).to.be.closeTo(footerBounds.left, 1);
                expect(frameRate.closest('[class*="route-controls"]')!.getBoundingClientRect().height).to.equal(24);
                expect(speedFrame.getBoundingClientRect().right).to.be.closeTo(timingBounds.left, 1);
                expect(controls.getBoundingClientRect().height).to.equal(24);
                if (compact) {
                    const routeRow = footer.querySelector('[class*="route-footer"]')!;
                    expect(getComputedStyle(routeRow).paddingInlineStart).to.equal('0px');
                    expect(getComputedStyle(routeRow).paddingInlineEnd).to.equal('0px');
                    expect(routeRow.getBoundingClientRect().top).to.be.closeTo(timingBounds.bottom, 1);
                    expect(getComputedStyle(footer).backgroundColor).to.match(/^rgb\(/);
                    const row = routeRow.getBoundingClientRect();
                    const button = routeRow.querySelector('button[aria-label="Rename"]')!.getBoundingClientRect();
                    expect(button.top + button.height / 2).to.be.closeTo(row.top + row.height / 2, 1);
                } else {
                    expect(pacingBounds.right).to.be.below(timingBounds.left);
                    if (width < 768) {
                        const routeRow = footer.querySelector('[class*="route-footer"]')!;
                        expect(routeRow.getBoundingClientRect().top).to.be.at.least(controls.getBoundingClientRect().bottom);
                    } else {
                        const routeName = controls.querySelector('[class*="route-inline"]')!;
                        const rename = routeName.querySelector('button[aria-label="Rename"]')!.getBoundingClientRect();
                        expect(rename.left).to.be.at.least(frameRate.getBoundingClientRect().right);
                        expect(rename.right).to.be.at.most(pacingBounds.left);
                    }
                }
                const icon = speedField.querySelector('[class*="speed-icon"]');
                if (compact) {
                    expect(icon).to.be.null;
                } else {
                    expect(speed.getBoundingClientRect().left - icon!.getBoundingClientRect().right).to.be.closeTo(2, 0.1);
                }
                const speedFieldBounds = speedField.getBoundingClientRect();
                const speedFrameBounds = speedFrame.getBoundingClientRect();
                expect(speedFrameBounds.top).to.be.closeTo(pacingBounds.top, 0.1);
                expect(speedFrameBounds.bottom).to.be.closeTo(pacingBounds.bottom, 0.1);
                const speedBorder = getComputedStyle(speedFrame, '::after');
                expect(speedBorder.borderInlineStartWidth).to.equal('0px');
                expect(speedBorder.borderInlineEndWidth).to.equal('1px');
                expect(speedBorder.borderBlockStartWidth).to.equal('1px');
                expect(speedBorder.borderBlockEndWidth).to.equal('1px');
                expect(speedFieldBounds.right).to.be.at.most(footerBounds.right);
                expect(speedFrameBounds.left).to.be.closeTo(pacingBounds.right, 1);
                expect(speedFieldBounds.left - speedFrameBounds.left).to.be.closeTo(compact ? 2 : 0, 0.1);
                expect(speedFieldBounds.top).to.be.closeTo(pacingBounds.top, 1);
                expect(speedFieldBounds.bottom).to.be.closeTo(pacingBounds.bottom, 1);
                const speedBounds = speed.getBoundingClientRect();
                expect(speedBounds.top + speedBounds.height / 2).to.be.closeTo(pacingBounds.top + pacingBounds.height / 2, 1);
                expect(options[0].getBoundingClientRect().height).to.be.lessThan(pacingBounds.height);
                expect(timingBounds.right).to.be.closeTo(footerBounds.right, 1);
                expect(getComputedStyle(timing).paddingInlineStart).to.equal(compact ? '0px' : '2px');
                expect(getComputedStyle(timing).paddingInlineEnd).to.equal(compact ? '0px' : '8px');
                expect(footer.querySelectorAll('hr[aria-orientation="vertical"]')).to.have.length(1);
                expect(timingBounds.left).to.be.closeTo(speedFrameBounds.right, 1);
                expect(timingBounds.top).to.be.closeTo(speedFieldBounds.top, 1);
                expect(timingBounds.height).to.equal(24);
                const addition = timing.querySelector('[role="img"][aria-label="+"]')!;
                const additionBounds = addition.getBoundingClientRect();
                const dividerBounds = addition.previousElementSibling!.getBoundingClientRect();
                expect(additionBounds.width).to.equal(10);
                expect(additionBounds.height).to.be.closeTo(additionBounds.width, 0.1);
                expect(additionBounds.left + additionBounds.width / 2).to.be.closeTo(dividerBounds.left + dividerBounds.width / 2, 0.1);
                expect(additionBounds.top + additionBounds.height / 2).to.be.closeTo(dividerBounds.top + dividerBounds.height / 2, 0.1);
                controls.querySelectorAll('[role="group"] hr').forEach((divider) => {
                    const bounds = divider.getBoundingClientRect();
                    expect(bounds.top).to.be.closeTo(timingBounds.top, 1);
                    expect(bounds.bottom).to.be.closeTo(timingBounds.bottom, 1);
                });
            });
        }
    });

    it("keeps the image pause input reachable without scrolling on a narrow phone", () => {
        cy.viewport(320, 800);
        cy.get('input[aria-label^="Estimated map speed"]').should('exist');
        cy.document().then((document) => document.fonts.ready);
        cy.get('input[aria-label="Image pause duration"]').should(($input) => {
            const input = $input[0];
            const controls = input.closest('[class*="footer-controls"]')!;
            const bounds = input.getBoundingClientRect();
            const visible = controls.getBoundingClientRect();
            expect(controls.scrollWidth).to.equal(controls.clientWidth);
            expect(visible.right).to.be.at.most(input.ownerDocument.documentElement.clientWidth);
            expect(bounds.left).to.be.at.least(visible.left);
            expect(bounds.right).to.be.at.most(visible.right);
        }).click().type('{selectall}2').should('have.value', '2');
    });

    it("aligns uploads, Play/Pause, and recording controls without overlap on narrow screens", () => {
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
                const uploadTrack = button.parentElement!.querySelector('button[aria-label="Replace file with GPS tracks"]')!.getBoundingClientRect();
                expect(uploadTrack.left).to.be.at.least(play.right);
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
        cy.get('[class*="drag-readout"]')
            .should("be.visible")
            .invoke("text").should("match", /^\d{2}:\d{2}:\d{2} · \d+%.* (km|mi)/);
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .trigger("keydown", { key: " ", force: true });
        cy.get('span[role="button"][aria-label*="Image"]').first().should("have.attr", "aria-pressed", "false");
        cy.get('[class*="drag-readout"]').should("not.exist");
    });
});

describePlayerGroup("image-markers", () => {
    it("centers each pan target over its marker stem", () => {
        for (const label of ["Pan to image", "Pan to whole route at end"]) {
            cy.get(`button[aria-label="${label}"]`).first().should(($button) => {
                const button = $button[0];
                const stem = button.parentElement!.querySelector('span[role="button"], span[role="presentation"]')!.getBoundingClientRect();
                const icon = button.querySelector("svg")!.getBoundingClientRect();
                expect(icon.left + icon.width / 2, label).to.be.closeTo(stem.left + stem.width / 2, 0.5);
                expect(icon.bottom).to.be.at.most(stem.top + 0.5);
            });
        }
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
        cy.get('span[role="button"][aria-label*="Image"]').first().trigger("mouseout", "bottom", { force: true });
        cy.get('[class*="drag-readout"]').should("not.exist");
        cy.get('span[role="button"][aria-label*="Image"]').first().focus()
            .trigger("keydown", { key: "Enter", force: true })
            .should("have.attr", "aria-pressed", "true")
            .trigger("keydown", { key: " ", force: true })
            .should("have.attr", "aria-pressed", "false")
            .and("be.focused");
    });

    it("clears the selected image marker when clicking elsewhere in the player panel", () => {
        const marker = 'span[role="button"][aria-label*="Image"]';
        cy.get(marker, { timeout: 20000 }).first()
            .focus()
            .trigger("keydown", { key: "Enter", force: true })
            .should("have.attr", "aria-pressed", "true");
        cy.get('output[aria-label="Estimated recording duration"]').click();
        cy.get(marker).first().should("have.attr", "aria-pressed", "false");
        cy.get('[class*="drag-readout"]').should("not.exist");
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
        cy.get('span[role="button"][aria-label*="Image"]').first().then(([$marker]) => {
            cy.get('[class*="drag-readout"]').should(([$readout]) => {
                expect($readout.textContent).to.match(/^\d{2}:\d{2}:\d{2} · \d+%.* (km|mi)/);
                const readout = $readout.getBoundingClientRect();
                const icon = $marker.parentElement!.querySelector("button")!.getBoundingClientRect();
                const lane = $marker.parentElement!.parentElement!.getBoundingClientRect();
                const centeredLeft = icon.left + (icon.width - readout.width) / 2;
                const expectedLeft = Math.max(lane.left, Math.min(centeredLeft, lane.right - readout.width));
                expect(Math.abs(readout.left - expectedLeft)).to.be.lessThan(1);
                expect(icon.top - readout.bottom).to.be.closeTo(2, 1);
            });
        });
        cy.get('[role="tooltip"]').should("not.exist");
        cy.document().then((document) => {
            cy.get('span[role="button"][aria-label*="Image"]').first()
                .trigger("mouseout", "bottom", { eventConstructor: "MouseEvent", relatedTarget: document.body });
        });
        cy.get('span[role="button"][aria-label*="Image"]').first()
            .invoke("attr", "class").should("not.match", /highlight/);
        cy.get('[class*="drag-readout"]').should("not.exist");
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
        cy.get('[class*="drag-readout"][aria-hidden="true"]').should(([$readout]) => {
            expect($readout.textContent).to.match(/^\d{2}:\d{2}:\d{2} · 50%/);
            const readout = $readout.getBoundingClientRect();
            const icon = $readout.ownerDocument.querySelector('[class*="image-marker-container"][inert] > button')!.getBoundingClientRect();
            expect(Math.abs(readout.left + readout.width / 2 - icon.left - icon.width / 2)).to.be.lessThan(1);
            expect(readout.bottom).to.be.at.most(icon.top);
        });
        cy.get('input[aria-label="Slider"]').should("have.css", "cursor", "grabbing");
        cy.get("body").trigger("pointercancel");
        cy.get('[class*="drag-readout"][aria-hidden="true"]').should("not.exist");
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
