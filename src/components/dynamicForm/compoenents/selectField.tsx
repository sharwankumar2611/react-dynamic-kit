import { useFormContext } from 'react-hook-form';
import * as React from 'react';
import { Typography, Select, MenuItem, InputLabel, FormControl } from '@mui/material';
import { FieldSchema } from '../formType';
import { getNestedErrorMessage } from '../util';

interface SelectFieldProps {
  formfield: FieldSchema;
  readOnly: boolean;
  fieldName: string;
}

const SelectField: React.FC<SelectFieldProps> = ({ formfield, readOnly, fieldName }) => {
  
  const { register, formState: { errors }, setValue, trigger, watch } = useFormContext();

  const selectedValue = watch(fieldName);
  const errorMessage = getNestedErrorMessage(errors,fieldName);

  const { onChange, ...inputProps } = register(fieldName, {
    required: formfield.validation?.required,
    validate: formfield.validation?.customValidation,
  });

  return (
    <FormControl
      fullWidth
      variant={readOnly ? "standard" : formfield.variant ?? "outlined"}
      disabled={readOnly || formfield.disabled}
      error={!!errorMessage}
    >
      <InputLabel>{formfield.label}</InputLabel>
      <Select
        label={formfield.label}
        value={selectedValue || ""}
        onChange={(e) => {
          setValue(fieldName, e.target.value);
          onChange(e);
          trigger(fieldName);
        }}
        {...inputProps}
      >
        {formfield.options?.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
      {errorMessage && (
        <Typography variant="caption" color="error">
          {errorMessage}
        </Typography>
      )}
    </FormControl>
  );
};

export default SelectField;
