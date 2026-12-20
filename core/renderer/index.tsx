import React from "react";
import { View, Text, TextInput } from "react-native";
import { Picker } from "@react-native-picker/picker";
import GlobalStyles from "@/core/constants/styles";
import { CameraInput } from "../components/widgets/camera";
import { MultiCameraInput } from "../components/widgets/multi-camera";
import NumericInput from "../components/widgets/numeric";
import { useLanguage } from "@/core/contexts/LanguageContext";
import { Checkbox } from "expo-checkbox";
import { FieldRendererProps } from "@/core/types/field-renderer-props";
import DateRangeInput from "../components/widgets/date-range";
import GeoPosition3D from "../components/widgets/geo-position-3d";

import { constants } from "@/core/constants/constants";
import SanitizedTextInput, { removeAccentsAndSpecialChars } from "../components/widgets/sanitized-text-input";
import DateInput from "../components/widgets/date";

import {
    INSTANCE_FIELD_TYPES,
    INSTANCE_WIDGET_RENDERERS,
    type InstanceFieldType,
    type InstanceWidgetRenderProps,
} from "../../app-instance/widgets";

interface DefaultFieldParams extends InstanceWidgetRenderProps {
    instanceTypes: readonly InstanceFieldType[];
}

function getFirstErrorMessage(error: unknown): string | null {
    if (!error) return null;
    if (typeof error === 'string') return error;
    if (Array.isArray(error)) {
        for (const item of error) {
            const msg = getFirstErrorMessage(item);
            if (msg) return msg;
        }
        return null;
    }
    if (typeof error === 'object') {
        for (const value of Object.values(error)) {
            const msg = getFirstErrorMessage(value);
            if (msg) return msg;
        }
    }
    return null;
}

function handleDefaultField({
    field,
    editMode,
    language,
    error,
    formik,
    instanceTypes,
}: DefaultFieldParams): React.ReactNode {
    const fieldType = String(field.type);
    const isDeclaredByInstance = (instanceTypes as readonly string[]).includes(fieldType);
    const renderer = INSTANCE_WIDGET_RENDERERS[fieldType as InstanceFieldType];

    if (renderer) {
        const label = field.label?.[language];
        const errorMessage = getFirstErrorMessage(error);

        return (
            <View
                key={field.id}
                style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}
            >
                {label ? <Text style={GlobalStyles.label}>{label}</Text> : null}
                <View>
                    {renderer({ field, editMode, language, error, formik })}
                </View>
                {/* TODO: verificar a responsabilidade do próprio componente mostrar seus erros */}
                {/* {errorMessage ? <Text style={GlobalStyles.errorText}>{errorMessage}</Text> : null} */}
            </View>
        );
    }

    if (isDeclaredByInstance && __DEV__) {
        console.warn(
            `[FieldRenderer] Tipo "${fieldType}" consta em INSTANCE_FIELD_TYPES, mas não possui renderer em INSTANCE_WIDGET_RENDERERS.`
        );
    }

    return null;
}

const FieldRenderer: React.FC<FieldRendererProps> = ({ field, editMode, formik }) => {
    const { language } = useLanguage();
    const { value, onChange } = formik;

    const error = formik.errors?.[field.id];

    switch (field.type) {
        case "photo":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    {/* TODO: adequar a função handleDelete */}
                    <CameraInput name={field.id} language={language.replace("-", "")} />
                </View>
            );
        case "photos":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    {/* TODO: adequar a função handleDelete */}
                    <MultiCameraInput name={field.id} handleDelete={() => { }} language={language.replace("-", "")} />
                </View>
            );
        case "number":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <NumericInput
                        step={field.step || 1}
                        value={value || ''}
                        max={field.max ?? undefined}
                        min={field.min ?? undefined}
                        onChange={(text: string) => onChange(field.id, text)}
                    />
                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "currency":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>

                    <View style={[GlobalStyles.input, { flexDirection: 'row', alignItems: 'center' }]}>
                        <Text style={{ marginRight: 6, color: '#555', fontWeight: 'bold' }}>
                            {field.currency || "R$"}
                        </Text>

                        <TextInput
                            placeholder={field.placeholder ? field.placeholder[language] : "0.00"}
                            value={value !== undefined && value !== null ? String(value) : ''}
                            onChangeText={(text) => {
                                let formatted = text.replace(',', '.');
                                formatted = formatted.replace(/[^0-9.]/g, '');

                                const parts = formatted.split('.');
                                if (parts.length > 2) {
                                    formatted = parts[0] + '.' + parts.slice(1).join('');
                                }

                                const precision = field.precision !== undefined ? field.precision : 2;
                                if (parts.length === 2 && parts[1].length > precision) {
                                    formatted = `${parts[0]}.${parts[1].substring(0, precision)}`;
                                }

                                onChange(field.id, formatted);
                            }}
                            style={{ flex: 1, padding: 0, margin: 0, borderWidth: 0, backgroundColor: 'transparent' }}
                            keyboardType="numeric"
                            maxLength={field.max}
                        />
                    </View>

                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "text":
        case "email":
        case "password":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <TextInput
                        placeholder={field.placeholder ? field.placeholder[language] : ""}
                        value={value || ''}
                        onChangeText={(text) => onChange(field.id, text)}
                        style={GlobalStyles.input}
                        secureTextEntry={field.type === "password"}
                        maxLength={field.max}
                    />
                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "uppercase_text":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <TextInput
                        placeholder={field.placeholder ? field.placeholder[language] : ""}
                        value={value || ''}
                        onChangeText={(text) => onChange(field.id, text.toUpperCase())}
                        style={GlobalStyles.input}
                        autoCapitalize="characters"
                        maxLength={field.max}
                    />
                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "lowercase_text":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <TextInput
                        placeholder={field.placeholder ? field.placeholder[language] : ""}
                        value={value || ''}
                        onChangeText={(text) => onChange(field.id, text.toLowerCase())}
                        style={GlobalStyles.input}
                        autoCapitalize="none"
                        maxLength={field.max}
                    />
                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "sanitized_text":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <SanitizedTextInput
                        placeholder={field.placeholder ? field.placeholder[language] : ""}
                        value={value || ''}
                        onChangeText={(text) => onChange(field.id, text)}
                        style={GlobalStyles.input}
                        maxLength={field.max}
                        onSanitize={removeAccentsAndSpecialChars}
                    />
                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "checkbox":
            return (
                <View style={[GlobalStyles.fieldContainer, GlobalStyles.section]}>
                    <Checkbox
                        style={GlobalStyles.checkbox}
                        value={value || false}
                        onValueChange={(val) => onChange(field.id, val)}
                    />
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                </View>
            );
        case "select":
            return (
                <View style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <View style={GlobalStyles.pickerContainer}>
                        <Picker
                            selectedValue={value}
                            onValueChange={(val) => onChange(field.id, val)}
                            style={GlobalStyles.picker}
                        >
                            {field.options?.map((opt) => (
                                <Picker.Item label={opt.label[language]} value={opt.value} key={opt.value} />
                            ))}
                        </Picker>
                    </View>
                </View>
            );
        case "coordinate_3d":
            return (
                <View key={field.id} style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <GeoPosition3D parent={field.id} field={field} />
                </View>
            );
        case "date":
            return (
                <View key={field.id} style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <Text style={GlobalStyles.label}>{field.label[language]}</Text>
                    <DateInput
                        value={value || ''}
                        onChange={(text) => onChange(field.id, text)}
                        parent={field.id}
                        error={error}
                    />
                    {error && <Text style={GlobalStyles.errorText}>{error}</Text>}
                </View>
            );
        case "date_range":
            return (
                <View key={field.id} style={[GlobalStyles.fieldContainer, { marginTop: constants.margin }]}>
                    <DateRangeInput parent={field.id} error={error} />
                </View>
            );
        default:
            return handleDefaultField({
                field,
                editMode: editMode ?? false,
                language,
                error,
                formik,
                instanceTypes: INSTANCE_FIELD_TYPES,
            });
    }
};

export default FieldRenderer;