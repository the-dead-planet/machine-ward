import { FC, useState } from 'react';
import { Dialog, Menu, MenuItem, P } from '@web-ui';
import { getMachineMenuLinks, useMultipleTranslations, useTranslation } from '@apparatus';
import { useWebMachineWard } from '@web-apparatus';
import { T } from '@web-apparatus';
import type { SizeVariant } from '@ui';
import { SettingsDialog } from './settings/SettingsDialog';
import { KeyboardShortcutsDialog } from './keyboard-shortcuts/KeyboardShortcutsDialog';
import styles from './layout-menu.module.css';

export const LayoutMenu: FC<{ size: SizeVariant }> = ({ size }) => {
    const { namespace, translationKey, individuator } = useWebMachineWard();
    const [openDialog, setOpenDialog] = useState<'individuator' | 'keyboard-shortcuts' | null>(null);
    const [showRebootConfirmation, setShowRebootConfirmation] = useState(false);
    const tooltip = useTranslation({ n: namespace, t: translationKey.Menu });
    const [rebootLabel, cancelLabel, rebootText, confirmLabel] = useMultipleTranslations([
        { n: namespace, t: translationKey.RebootMachine },
        { n: namespace, t: translationKey.Cancel },
        { n: namespace, t: translationKey.RebootMachineText },
        { n: namespace, t: translationKey.Confirm },
    ]);
    const links = getMachineMenuLinks(window.location.hostname);

    return (
        <>
            <Menu
                aria-label={tooltip}
                tooltip={tooltip}
                iconActiveColor="secondary"
                size={size}
                tooltipPlacement="bottom"
                placement="bottom-right"
                menuListClassName={styles['menu']}
            >
                <MenuItem
                    key="individuator"
                    isFirst
                    type="button"
                    closeOnPress
                    onClick={() => setOpenDialog('individuator')}
                >
                    <T
                        n={individuator.namespace}
                        t={individuator.translationKey.IndividuatorName}
                    />
                </MenuItem>
                <MenuItem
                    key="keyboard-shortcuts"
                    type="button"
                    closeOnPress
                    onClick={() => setOpenDialog('keyboard-shortcuts')}
                >
                    <T n={namespace} t={translationKey.KeyboardShortcuts} />
                </MenuItem>
                <MenuItem
                    key="component-library"
                    type="link"
                    href={links.componentLibrary}
                    target="_blank"
                    rel="noreferrer"
                >
                    <T n={namespace} t={translationKey.ComponentLibrary} />
                </MenuItem>
                <MenuItem
                    key="icon-creators"
                    type="link"
                    href={links.iconCreators}
                    target="_blank"
                    rel="noreferrer"
                >
                    <T n={namespace} t={translationKey.IconCreators} />
                </MenuItem>
                <MenuItem
                    key="legal"
                    type="link"
                    href={links.legal}
                    target="_blank"
                    rel="noreferrer"
                    disabled
                >
                    <T n={namespace} t={translationKey.Legal} />
                </MenuItem>
                <MenuItem
                    key="privacy"
                    type="link"
                    href={links.privacy}
                    target="_blank"
                    rel="noreferrer"
                    disabled
                >
                    <T n={namespace} t={translationKey.Privacy} />
                </MenuItem>
                <MenuItem
                    key="reboot-machine"
                    type="button"
                    closeOnPress
                    onClick={() => setShowRebootConfirmation(true)}
                >
                    <T n={namespace} t={translationKey.RebootMachine} />
                </MenuItem>
            </Menu>
            {openDialog === 'individuator' ? (
                <SettingsDialog
                    onClose={() => setOpenDialog(null)}
                    onOpenKeyboardShortcuts={() => setOpenDialog('keyboard-shortcuts')}
                />
            ) : null}
            {openDialog === 'keyboard-shortcuts' ? (
                <KeyboardShortcutsDialog
                    onClose={() => setOpenDialog(null)}
                    onOpenIndividuator={() => setOpenDialog('individuator')}
                />
            ) : null}
            {showRebootConfirmation && (
                <Dialog
                    header={rebootLabel}
                    closeText={cancelLabel}
                    variant="fill-translucent"
                    onClose={() => setShowRebootConfirmation(false)}
                    save={{ saveText: confirmLabel, onSave: () => window.location.reload() }}
                >
                    <P>{rebootText}</P>
                </Dialog>
            )}
        </>
    );
};
