import * as React from 'react';
import { TextField } from '@mui/material';
import { useFormContext } from 'react-hook-form';
import { FieldSchema } from '../formType';
import { getNestedErrorMessage } from '../util';

interface InputFieldProps {
  formfield: FieldSchema;
  readOnly: boolean;
  fieldName: string;
}

const InputField: React.FC<InputFieldProps> = ({ formfield, readOnly, fieldName }) => {
  
  const { register, formState: { errors } } = useFormContext();
  const errorMessage = getNestedErrorMessage(errors, fieldName);
  
  const validationRules = {
    required: formfield.validation?.required,
    maxLength: formfield.validation?.string?.maxLength,
    minLength: formfield.validation?.string?.minLength,
    max: formfield.validation?.number?.max,
    min: formfield.validation?.number?.min,
    pattern: formfield.validation?.string?.pattern,
    validate: formfield.validation?.customValidation,
  };

  return (
    <TextField
      label={
        <span>
          {formfield.label} {formfield.validation?.required ? <span style={{ color: 'red' }}>*</span> : ''}
        </span>
      }

      variant={readOnly ? "standard" : formfield.variant ?? "outlined"}
      fullWidth
      type={formfield.type}
      disabled={readOnly || formfield.disabled}
      placeholder={formfield.placeholder}
      helperText={errorMessage || formfield.helperText || ''}
      error={!!errorMessage}
      {...register(fieldName, validationRules)}
    />
  );
};

export default InputField;
