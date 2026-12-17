import { createContext, ReactNode, useContext } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
    ColorVariant,
    DEFAULT_SIZE,
    FillVariant,
    SizeVariant,
    colorOptions,
    fillVariantOptions,
} from '@ui';
import { Text } from '../design-system/typography';

const styles = StyleSheet.create({
    container: {
        alignSelf: 'stretch',
        width: '100%',
        gap: 12,
    },
    section: {
        width: '100%',
        gap: 4,
    },
    row: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-start',
    },
    cell: {
        flex: 1,
        minWidth: 0,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export const GallerySizeContext = createContext<SizeVariant>(DEFAULT_SIZE);

interface VariantGalleryProps<Variant extends string = FillVariant> {
    colors?: readonly ColorVariant[];
    size?: SizeVariant;
    variants?: readonly Variant[];
    render: (options: {
        size: SizeVariant;
        color: ColorVariant;
        variant: Variant;
    }) => ReactNode;
    children?: ReactNode;
    scrollEnabled?: boolean;
    stackVariants?: boolean;
}

export const VariantGallery = <Variant extends string = FillVariant>({
    colors = colorOptions,
    size: providedSize,
    variants = fillVariantOptions as unknown as readonly Variant[],
    render,
    children,
    scrollEnabled,
    stackVariants = false,
}: VariantGalleryProps<Variant>) => {
    const selectedSize = useContext(GallerySizeContext);
    const size = providedSize ?? selectedSize;
    const variantSections = stackVariants ? variants.map((variant) => [variant]) : [variants];
    const content = (
        <>
            {children}
            <View style={styles.section}>
                <Text style={styles.label}>{size}</Text>
                {variantSections.map((section) => (
                    <View key={section.join(",")} style={styles.section}>
                        <View style={styles.row}>
                            {section.map((variant) => (
                                <View key={variant} style={styles.cell}>
                                    <Text>{variant}</Text>
                                </View>
                            ))}
                        </View>
                        {colors.map((color) => (
                            <View key={color} style={styles.row}>
                                {section.map((variant) => (
                                    <View
                                        key={`${size}-${color}-${variant}`}
                                        style={styles.cell}
                                    >
                                        {render({ color, variant, size })}
                                    </View>
                                ))}
                            </View>
                        ))}
                    </View>
                ))}
            </View>
        </>
    );

    return scrollEnabled === false ? (
        <View style={styles.container}>{content}</View>
    ) : (
        <ScrollView contentContainerStyle={styles.container}>
            {content}
        </ScrollView>
    );
};
