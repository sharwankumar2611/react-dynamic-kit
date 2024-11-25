// "use client";
import * as React from 'react';
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Controller, useFormContext } from "react-hook-form";
import dayjs, { Dayjs } from "dayjs";
import { FieldSchema } from '../formType';
import { getNestedErrorMessage } from '../util';

interface DateFieldProps {
  formfield: FieldSchema;
  readOnly: boolean;
  fieldName: string;
}

const DateField: React.FC<DateFieldProps> = ({ formfield, readOnly, fieldName }) => {
  const defaultFormat = "YYYY-MM-DD";
  const { control, formState: { errors } } = useFormContext();


  const errorMessage = getNestedErrorMessage(errors, fieldName);

  const shouldDisableDate = (date: Dayjs | null) => {
    if (!date) return false;
    return formfield?.dateValidation?.disabledDates?.some((disabledDate) =>
      dayjs(disabledDate, formfield?.dateValidation?.format ?? defaultFormat).isSame(date, "day")
    ) ?? false;
  };

  const shouldDisableMonth = (month: number) => formfield?.dateValidation?.disabledMonths?.includes(month) ?? false;

  const shouldDisableYear = (year: number) => formfield?.dateValidation?.disabledYears?.includes(year) ?? false;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Controller
        name={fieldName}
        control={control}
        rules={{
          validate: (value) => {
            const selectedDate = value ? dayjs(value, formfield?.dateValidation?.format ?? defaultFormat) : null;

            // Required field validation
            if (!selectedDate && formfield?.validation?.required) {
              const requiredMessage = typeof formfield.validation.required === "object"
                ? formfield.validation.required.message
                : "This field is required";
              return requiredMessage;
            }

            // Min date validation
            if (selectedDate && formfield?.dateValidation?.minDate) {
              const minDate = dayjs(formfield.dateValidation.minDate, formfield?.dateValidation?.format ?? defaultFormat);
              if (selectedDate.isBefore(minDate)) {
                return `Date must be after ${minDate.format(formfield?.dateValidation?.format ?? defaultFormat)}`;
              }
            }

            // Max date validation
            if (selectedDate && formfield?.dateValidation?.maxDate) {
              const maxDate = dayjs(formfield.dateValidation.maxDate, formfield?.dateValidation?.format ?? defaultFormat);
              if (selectedDate.isAfter(maxDate)) {
                return `Date must be before ${maxDate.format(formfield?.dateValidation?.format ?? defaultFormat)}`;
              }
            }

            // Disable past date validation
            if (selectedDate && formfield?.dateValidation?.disablePast && selectedDate.isBefore(dayjs())) {
              return "Date must be in the future";
            }

            // Age validation
            if (selectedDate && formfield?.dateValidation?.ageValidation) {
              const age = dayjs().diff(selectedDate, 'year');
              const { minAge, maxAge } = formfield.dateValidation.ageValidation;

              if (minAge && age < minAge) {
                return `You must be at least ${minAge} years old.`;
              }
              if (maxAge && age > maxAge) {
                return `You must be younger than ${maxAge} years old.`;
              }
            }

            return true;
          },
        }}
        render={({ field: { onChange, value } }) => (
          <DatePicker
            sx={{ width: '100%' }}
            minDate={dayjs(formfield?.dateValidation?.minDate || "1900-01-01")}
            maxDate={dayjs(formfield?.dateValidation?.maxDate || "2099-12-31")}
            disabled={formfield?.dateValidation?.disabled || readOnly}
            disableFuture={formfield?.dateValidation?.disableFuture ?? false}
            disablePast={formfield?.dateValidation?.disablePast ?? false}
            label={formfield.label || "Select a date"}
            shouldDisableDate={shouldDisableDate}
            shouldDisableMonth={(month) => shouldDisableMonth(month.month())}
            shouldDisableYear={(year) => shouldDisableYear(year.year())}
            value={value ? dayjs(value, formfield?.dateValidation?.format ?? defaultFormat) : null}
            onChange={(newValue: Dayjs | null) => {
              const formattedDate = newValue ? newValue.format(formfield?.dateValidation?.format ?? defaultFormat) : null;
              onChange(formattedDate);
            }}
            slotProps={{
              textField: {
                helperText: errorMessage || "Please fill this field",
                error: !!errorMessage,
                variant: readOnly ? "filled" : "outlined",
              },
            }}
          />
        )}
      />
    </LocalizationProvider>
  );
};

export default DateField;
