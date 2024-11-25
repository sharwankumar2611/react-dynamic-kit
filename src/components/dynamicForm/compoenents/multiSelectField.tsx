import * as React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Typography, Select, MenuItem, InputLabel, FormControl, Box, Chip, OutlinedInput, useTheme, Theme } from '@mui/material';
import { FieldSchema } from '../formType';
import { getNestedErrorMessage } from '../util';

const MenuProps = {
  PaperProps: {
    style: {
      width: 250,
    },
  },
};

interface MultiSelectFieldProps {
  formfield: FieldSchema;
  readOnly: boolean;
  fieldName: string;
}

const MultiSelectField: React.FC<MultiSelectFieldProps> = ({ formfield, readOnly, fieldName }) => {

  const { control, formState: { errors }, reset } = useFormContext();
  const theme = useTheme();

  const getStyles = React.useCallback(
    (name: string, selectedNames: readonly string[], theme: Theme) => ({
      fontWeight: selectedNames.includes(name)
        ? theme.typography.fontWeightMedium
        : theme.typography.fontWeightRegular,
    }),
    []
  );

  const errorMessage = getNestedErrorMessage(errors, fieldName);
  const error = errorMessage ? { message: errorMessage } : undefined;

  React.useEffect(() => {
    reset({
      [fieldName]: [],
    });
  }, [reset, fieldName]);

  return (
    <FormControl sx={{ width: '100%' }} error={!!error}>
      <InputLabel>{formfield.label}</InputLabel>
      <Controller
        name={fieldName}
        control={control}
        defaultValue={[]}
        rules={{
          required: formfield.validation?.required ? 'At least one option must be selected' : undefined,
          validate: {
            customValidation: (value) =>
              value.length >= 1 || 'You must select at least one name',
            maxSelectionsValidation: (value) => {
              if (formfield.validation?.maxSelections && value.length > formfield.validation.maxSelections) {
                return `You can select a maximum of ${formfield.validation.maxSelections} options`;
              }
              return true;
            },
          },
        }}
        render={({ field: controllerField, fieldState }) => (
          <>
            <Select
              error={!!error}
              multiple
              value={controllerField.value || []}
              onChange={controllerField.onChange}
              input={<OutlinedInput label="Chip" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value: string) => {
                    const option = formfield.options?.find(opt => opt.value === value);
                    return option ? <Chip key={value} label={option.label} /> : null;
                  })}
                </Box>
              )}
              MenuProps={MenuProps}
              disabled={readOnly}
            >
              {formfield.options?.map((option: { value: string, label: string }) => (
                <MenuItem
                  key={option.value}
                  value={option.value}
                  style={getStyles(option.value, controllerField.value || [], theme)}
                >
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {fieldState?.error?.message && (
              <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                {fieldState.error.message}
              </Typography>
            )}
          </>
        )}
      />
    </FormControl>
  );
};

export default MultiSelectField;
