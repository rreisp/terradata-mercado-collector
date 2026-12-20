import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import GlobalStyles from '@/core/constants/styles';

export type DateFormat = 'dd/MM/yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';

export type DateInputProps = {
    value: string | Date | null | undefined;
    onChange: (date: string) => void;
    format?: DateFormat;
    placeholder?: string;
    disabled?: boolean;
};

type DateParts = {
    day: number;
    month: number;
    year: number;
};

const MONTH_MAP: Record<string, number> = {
    Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
    Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

const buildValidParts = (year: number, month: number, day: number): DateParts | null => {
    if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
    const candidate = new Date(year, month - 1, day);
    const isValid =
        candidate.getFullYear() === year &&
        candidate.getMonth() === month - 1 &&
        candidate.getDate() === day;
    return isValid ? { day, month, year } : null;
};

export const parseDateParts = (
    value: string | Date | null | undefined,
    format: DateFormat = 'dd/MM/yyyy'
): DateParts | null => {
    if (value == null) return null;

    // 1. Já é instância de Date
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) return null;
        return buildValidParts(value.getFullYear(), value.getMonth() + 1, value.getDate());
    }

    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;

    // 2. Formato Date.toString(): "Tue Dec 01 2026 00:00:00 GMT-0300"
    const jsDateMatch = trimmed.match(/^[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})\b/);
    if (jsDateMatch) {
        const month = MONTH_MAP[jsDateMatch[1]];
        const day = Number(jsDateMatch[2]);
        const year = Number(jsDateMatch[3]);
        if (month) return buildValidParts(year, month, day);
    }

    // 3. Formato ISO (ex.: "2026-12-01T03:00:00.000Z")
    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (isoMatch) {
        const parsed = new Date(trimmed);
        if (!Number.isNaN(parsed.getTime())) {
            return buildValidParts(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
        }
    }

    // 4. Formatos explícitos: dd/MM/yyyy, MM/dd/yyyy, yyyy-MM-dd
    const separator = format === 'yyyy-MM-dd' ? '-' : '/';
    const rawParts = trimmed.split(separator);
    if (rawParts.length !== 3 || !rawParts.every((p) => /^\d+$/.test(p))) return null;

    const parts = rawParts.map(Number);
    let day: number;
    let month: number;
    let year: number;

    switch (format) {
        case 'dd/MM/yyyy':
            [day, month, year] = parts;
            break;
        case 'MM/dd/yyyy':
            [month, day, year] = parts;
            break;
        case 'yyyy-MM-dd':
            [year, month, day] = parts;
            break;
        default:
            return null;
    }

    const yearRaw = rawParts[format === 'yyyy-MM-dd' ? 0 : 2];
    if (yearRaw.length !== 4) return null;

    return buildValidParts(year, month, day);
};

export const parseDateString = (
    value: string | Date | null | undefined,
    format: DateFormat = 'dd/MM/yyyy'
): Date | null => {
    if (!value) return null;
    const parts = parseDateParts(value, format);
    if (!parts) return null;

    return new Date(parts.year, parts.month - 1, parts.day);
};

export const formatDateValue = (
    date: Date,
    format: DateFormat = 'dd/MM/yyyy'
): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());

    switch (format) {
        case 'MM/dd/yyyy':
            return `${month}/${day}/${year}`;
        case 'yyyy-MM-dd':
            return `${year}-${month}-${day}`;
        case 'dd/MM/yyyy':
        default:
            return `${day}/${month}/${year}`;
    }
};

const DateInput: React.FC<DateInputProps> = ({
    value,
    onChange,
    format = 'dd/MM/yyyy',
    placeholder = 'Selecione uma data',
    disabled = false,
}) => {
    const [showPicker, setShowPicker] = useState(false);

    const parsedCurrentDate = parseDateString(value, format);
    const displayText = parsedCurrentDate
        ? formatDateValue(parsedCurrentDate, format)
        : placeholder;

    const handleOpen = () => {
        if (!disabled) {
            setShowPicker(true);
        }
    };

    const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        setShowPicker(false);

        if (event.type !== 'dismissed' && selectedDate) {
            onChange(formatDateValue(selectedDate, format));
        }
    };

    return (
        <View>
            <Pressable onPress={handleOpen} disabled={disabled}>
                <View pointerEvents="none" style={GlobalStyles.input}>
                    <Text>{displayText}</Text>
                </View>
            </Pressable>

            {showPicker && (
                <DateTimePicker
                    value={parsedCurrentDate ?? new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                />
            )}
        </View>
    );
};

export default DateInput;