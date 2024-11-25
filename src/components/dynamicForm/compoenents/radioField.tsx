// "use client";

import * as React from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';

import {  useFormContext, Controller } from 'react-hook-form';
import { Checkbox, FormGroup, Typography } from '@mui/material';
import { FieldSchema } from '../formType';
import { getNestedErrorMessage } from '../util';

interface RadioFieldProps {
  formfield: FieldSchema;
  readOnly: boolean;
  fieldName: string;
}

const RadioField: React.FC<RadioFieldProps> = ({ formfield, readOnly, fieldName }) => {
  
  const { control, watch, formState: { errors } } = useFormContext();
  const selectedValues = watch(fieldName) || [];
  const errorMessage = getNestedErrorMessage(errors,fieldName);
  const error = errorMessage ? { message: errorMessage } : undefined;

  return (
    <FormControl
      variant={readOnly ? 'standard' : formfield?.variant ?? 'outlined'}
      error={!!errorMessage}
    >
      <FormLabel id={`${formfield.name}-label`}>{formfield.label}</FormLabel>

      {readOnly ? (
        <Typography>
          {selectedValues.length > 0 ? selectedValues.join(', ') : 'No options selected'}
        </Typography>
      ) : (
        <FormGroup aria-labelledby={`${formfield.name}-label`}>
          {formfield.options?.map((option) => (
            <Controller
              key={option.value}
              name={fieldName}
              control={control}
              render={({ field: { onChange, value } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={(e) => {
                        const newValue = e.target.checked
                          ? [...(value || []), option.value]
                          : (value || []).filter((val: string) => val !== option.value);
                        onChange(newValue);
                      }}
                      checked={(value || []).includes(option.value)}
                      value={option.value}
                      disabled={readOnly}
                    />
                  }
                  label={option.label}
                />
              )}
              rules={{
                required: formfield.validation?.required,
                validate: {
                  maxSelections: (value: string[]) => {
                    const selectedCount = value ? value.length : 0;
                    const maxSelections = formfield.validation?.maxSelections;
                    return (
                      maxSelections === undefined ||
                      selectedCount <= maxSelections ||
                      `You can select a maximum of ${maxSelections} option${maxSelections > 1 ? 's' : ''}.`
                    );
                  },
                },
              }}
            />
          ))}
        </FormGroup>
      )}

      {error && (
        <Typography variant="caption" color="error">
          {typeof error === 'string' ? error : error.message}
        </Typography>
      )}
    </FormControl>
  );
};

export default RadioField;
