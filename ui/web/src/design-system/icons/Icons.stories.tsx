import type { Meta, StoryObj } from "storybook-react-rsbuild";
import { expect } from "storybook/test";
import { useState } from "react";
import { livePlayground } from "../../storybook/livePlayground";
import {
    appearanceColorOptions,
    Icons,
    iconStoryArgs,
    iconStoryControls,
    DEFAULT_SIZE,
    themeAppearanceStateOptions,
} from "@ui";
import iconRegistry from "@the-dead-planet/machine-ward-ui-common/src/design-system/icons/svg/noun-project/icon-registry.json";
import { RadioButtonGroup } from "../../forms/button-group";
import { TextInput } from "../../forms/text-input";
import { Icon } from "./Icon";
import { LinkText } from "../typography";
import styles from "./icons-gallery.module.css";

const { NounProject, ...otherIcons } = Icons;
const iconSources = {
    ...NounProject,
    ...otherIcons,
};
const catalogIcons = Object.entries(iconSources)
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([iconName, src]) => ({
        iconName,
        src,
        data: iconRegistry.find((entry) => entry.id.replaceAll("-", "").toLowerCase() === iconName.toLowerCase()),
    }));
const licenseOptions = [
    { value: "", label: "All" },
    ...Array.from(new Set(iconRegistry.map(({ license }) => license))).sort()
        .map((license) => ({ value: license, label: license })),
];

const CatalogLink = ({ href, children }: { href: string; children: string }) => (
    <LinkText href={href} className={styles["catalog-link"]} aria-label={`${children} (opens in a new tab)`}>
        {children}
        <Icon
            src={Icons.NounProject.ExternalLink}
            width={12}
            height={12}
            className={styles["catalog-link-icon"]}
        />
    </LinkText>
);
const nounProjectLicenseTerms = "https://thenounproject.com/legal/terms-of-use/#icon-licenses";
const licenseUrls = new Map([
    ["CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/"],
    ["Royalty-Free", nounProjectLicenseTerms],
    ["Royalty-Free License", nounProjectLicenseTerms],
    ["Noun Studio Royalty-Free Commercial License", nounProjectLicenseTerms],
    ["Public Domain", "https://creativecommons.org/publicdomain/mark/1.0/"],
    ["Public Domain (PD)", "https://creativecommons.org/publicdomain/mark/1.0/"],
]);

const meta = {
    title: "Design System/Icon",
    component: Icon,
    args: {
        ...iconStoryArgs,
        src: Icons.NounProject.Gear,
    },
    argTypes: iconStoryControls,
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
    name: "Playground with Live code editor",
};
livePlayground(Playground, { Icon }, meta);

export const Gallery: Story = {
    argTypes: {
        color: {
            table: {
                disable: true,
            },
        },
        src: {
            table: {
                disable: true,
            },
        },
        width: {
            table: {
                disable: true,
            },
        },
        height: {
            table: {
                disable: true,
            },
        },
        appearanceState: {
            table: {
                disable: true,
            },
        },
    },
    render: (args) => (
        <div className={styles.gallery}>
            {appearanceColorOptions.map((color) => (
                <section key={color} className={styles.section}>
                    <h3>
                        {args.size ?? DEFAULT_SIZE} / {color}
                    </h3>
                    {themeAppearanceStateOptions.map((appearanceState) => (
                        <div key={appearanceState} className={styles.row}>
                            <span>{appearanceState}</span>
                            {[
                                Icons.Circle,
                                Icons.Play,
                                Icons.NounProject.Gear,
                            ].map((src) => (
                                <Icon
                                    {...args}
                                    key={src}
                                    src={src}
                                    color={color}
                                    width={undefined}
                                    height={undefined}
                                    appearanceState={appearanceState}
                                />
                            ))}
                        </div>
                    ))}
                </section>
            ))}
        </div>
    ),
};

export const IconsWithCreators: Story = {
    parameters: {
        controls: {
            disable: true,
        },
    },
    render: function IconsWithCreatorsStory() {
        const [iconSearch, setIconSearch] = useState("");
        const [creatorSearch, setCreatorSearch] = useState("");
        const [licenseFilter, setLicenseFilter] = useState("");
        const iconQuery = iconSearch.trim().toLowerCase();
        const creatorQuery = creatorSearch.trim().toLowerCase();
        const matchingIcons = catalogIcons.filter(({ iconName, data }) =>
            iconName.toLowerCase().includes(iconQuery)
            && (data?.creator ?? "").toLowerCase().includes(creatorQuery)
            && (!licenseFilter || data?.license === licenseFilter)
        );

        return (
            <>
                <div className={styles.filters}>
                    <TextInput
                        label="Search icons"
                        placeholder="Glitch"
                        value={iconSearch}
                        onChange={setIconSearch}
                    />
                    <TextInput
                        label="Search creators"
                        placeholder="Creator name"
                        value={creatorSearch}
                        onChange={setCreatorSearch}
                    />
                    <RadioButtonGroup
                        label="License"
                        options={licenseOptions}
                        value={licenseFilter}
                        onChange={setLicenseFilter}
                    />
                </div>
                <table className={styles.creators}>
                    <thead>
                        <tr>
                            <th scope="col">Icon</th>
                            <th scope="col">Name</th>
                            <th scope="col">Creator</th>
                            <th scope="col">Source</th>
                            <th scope="col">License</th>
                        </tr>
                    </thead>
                    <tbody>
                        {matchingIcons.map(({ iconName, src, data }) => {
                            const licenseUrl = data && licenseUrls.get(data.license);

                            return (
                                <tr key={iconName}>
                                    <td>
                                        <Icon
                                            src={src}
                                            width={24}
                                            height={24}
                                            color="neutral"
                                        />
                                    </td>
                                    <th scope="row">
                                        {data?.url ? (
                                            <CatalogLink href={data.url}>{iconName}</CatalogLink>
                                        ) : iconName}
                                    </th>
                                    <td>
                                        {data?.creatorUrl ? (
                                            <CatalogLink href={data.creatorUrl}>{data.creator}</CatalogLink>
                                        ) : (data?.creator ?? "—")}
                                    </td>
                                    <td>
                                        {data ? (
                                            <CatalogLink href="https://thenounproject.com/">
                                                {data.source}
                                            </CatalogLink>
                                        ) : (
                                            <>
                                                <CatalogLink href="https://boxicons.com/icons?free=true">
                                                    Boxicons
                                                </CatalogLink>
                                                {" or "}
                                                <CatalogLink href="https://lucide.dev/icons">
                                                    Lucide
                                                </CatalogLink>
                                            </>
                                        )}
                                    </td>
                                    <td>
                                        {licenseUrl ? (
                                            <CatalogLink href={licenseUrl}>{data.license}</CatalogLink>
                                        ) : (data?.license ?? "—")}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </>
        );
    },
    play: async ({ canvas, userEvent }) => {
        const iconSearch = canvas.getByRole("textbox", { name: "Search icons" });
        const creatorSearch = canvas.getByRole("textbox", { name: "Search creators" });
        const clearLicense = canvas.getByRole("radio", { name: "All" });
        const plusMini = { name: /^PlusMini/ };

        await userEvent.type(iconSearch, "plusmini");
        await expect(canvas.getByRole("rowheader", plusMini)).toBeVisible();
        await expect(canvas.queryByRole("rowheader", { name: /^RouteTime/ })).not.toBeInTheDocument();

        await userEvent.type(creatorSearch, "Glitch");
        await expect(canvas.queryByRole("rowheader", plusMini)).not.toBeInTheDocument();
        await userEvent.clear(creatorSearch);
        await userEvent.type(creatorSearch, "lorena");
        await expect(canvas.getByRole("rowheader", plusMini)).toBeVisible();

        await userEvent.click(canvas.getByRole("radio", { name: "CC BY 3.0" }));
        await expect(canvas.queryByRole("rowheader", plusMini)).not.toBeInTheDocument();
        await userEvent.click(clearLicense);
        await expect(canvas.getByRole("rowheader", plusMini)).toBeVisible();
        await userEvent.clear(creatorSearch);
        await userEvent.clear(iconSearch);
    },
};
