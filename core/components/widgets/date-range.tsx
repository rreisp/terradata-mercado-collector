import React from 'react';
import { Text, View } from 'react-native';
import { useFormikContext } from 'formik';
import GlobalStyles from '@/core/constants/styles';
import { useLanguage } from '@/core/contexts/LanguageContext';
import DateInput from '@/core/components/widgets/date';

type DateRangeError = {
    start?: string;
    end?: string;
} | string | undefined;

type DateRangeInputProps = {
    parent: string;
    error?: DateRangeError;
};

type DateFieldProps = {
    label: string;
    value: string | Date | null | undefined;
    errorText?: string;
    onChangeValue: (val: string) => void;
};

const DateField: React.FC<DateFieldProps> = ({
    label,
    value,
    errorText,
    onChangeValue,
}) => (
    <View style={GlobalStyles.col6}>
        <Text style={GlobalStyles.label}>{label}</Text>
        <DateInput
            value={value}
            onChange={onChangeValue}
            format="dd/MM/yyyy"
            placeholder="dd/mm/aaaa"
        />
        {Boolean(errorText) && (
            <Text style={GlobalStyles.errorText}>{errorText}</Text>
        )}
    </View>
);

const DateRangeInput: React.FC<DateRangeInputProps> = ({ parent, error }) => {
    const { language } = useLanguage();
    const { values, setFieldValue } = useFormikContext<Record<string, any>>();

    const startValue: string | Date | null | undefined = values?.[parent]?.start ?? '';
    const endValue: string | Date | null | undefined = values?.[parent]?.end ?? '';

    const labels = language === 'pt-BR'
        ? { start: 'Data de Início:', end: 'Data de Término:' }
        : { start: 'Start Date:', end: 'End Date:' };

    const fieldErrors = typeof error === 'object' && error !== null ? error : undefined;
    const rangeError = typeof error === 'string' ? error : undefined;

    return (
        <>
            <View style={GlobalStyles.row}>
                <DateField
                    label={labels.start}
                    value={startValue}
                    errorText={fieldErrors?.start}
                    onChangeValue={(text) => setFieldValue(`${parent}.start`, text)}
                />

                <DateField
                    label={labels.end}
                    value={endValue}
                    errorText={fieldErrors?.end}
                    onChangeValue={(text) => setFieldValue(`${parent}.end`, text)}
                />
            </View>

            {Boolean(rangeError) && (
                <View style={GlobalStyles.row}>
                    <View style={GlobalStyles.col12}>
                        <Text style={GlobalStyles.errorText}>{rangeError}</Text>
                    </View>
                </View>
            )}
        </>
    );
};

export default DateRangeInput;