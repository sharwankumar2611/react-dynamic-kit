import { ValidationRule } from 'react-hook-form'; 
import { TextFieldVariants } from '@mui/material';

export  type TextFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'search'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'month'
  | 'week'
  | 'color'
  | 'file'
  | 'hidden'
  | 'checkbox'
  | 'radio';

// Enum for component types
export type ComponentType =
  | 'textField'
  | 'selectField'
  | 'multiSelectField'
  | 'radioField'
  | 'dateField'
  | 'autoCompleteField';

// Enum for data types
export type DataType = 'string' | 'number' | 'boolean' | 'date';

export type SelectOption = {
  value: string; // Unique identifier for the option
  label: string; // Display label for the option
};

// Validation rules for specific field types
export type NumberValidationRules = {
  min?: ValidationRule<number>;
  max?: ValidationRule<number>;
};

export type StringValidationRules = {
  minLength?: ValidationRule<number>;
  maxLength?: ValidationRule<number>;
  pattern?: ValidationRule<RegExp>;
};

export interface ValidationRules {
  required?: ValidationRule<boolean>;
  number?: NumberValidationRules;
  string?: StringValidationRules;
  customValidation?: (value: string | number | boolean) => boolean | string;
  maxSelections?: number;
  errorMessage?: string;
}

// Enhanced validation for date fields with additional constraints
export interface DateValidationRules {
  disabledDates?: string[]; // Dates to disable (e.g., ["2024-11-05"])
  disabledMonths?: number[]; // Months to disable (0 = January, 11 = December)
  disabledYears?: number[]; // Years to disable (e.g., [2024, 2025])
  maxDate?: string;
  minDate?: string;
  defaultValue?: string;
  disabled?: boolean;
  disableFuture?: boolean;
  disablePast?: boolean;
  format?: string; // Date format (e.g., "YYYY-MM-DD")
  readOnly?: boolean;
  locale?: string; // Locale for date formatting (e.g., "en-US")
  timeZone?: string; // Time zone (e.g., "UTC")
  ageValidation?: { // Age validation rules
    minAge?: number;
    maxAge?: number;
  };
}

// Field schema definition
export interface FieldSchema {
  name: string; // Field name (unique)
  label: string; // Display label
  type: TextFieldType; // Field type
  fieldType: ComponentType; // Field component type
  dataType: DataType; // Expected data type
  groupName?: string; // Group for logical grouping
  variant?: TextFieldVariants; // MUI TextField variant
  sequence?: number; // Order/sequence of the field
  validation?: ValidationRules; // Validation rules
  dateValidation?: DateValidationRules; // Date-specific validation rules
  options?: SelectOption[]; // Select options (for select/multi-select fields)
  nestedRootValue?: string; // Root value for nested fields

  placeholder?: string; // Placeholder text
  helperText?: string; // Helper text
  tooltip?: string; // Tooltip for additional info
  disabled?: boolean; // Disabled state
  isMultipleValues?: boolean; // True if the field holds multiple values
  nestedFieldsLimit?: number; // Limit on the number of nested fields
  nestedFields?: FieldSchema[]; // Nested fields (for complex structures)
}

export interface ArrayFieldFormProps {
  field: FieldSchema;
  renderField: (formField: FieldSchema, fieldName: string) => JSX.Element | null;
}

// Recursive form schema for nested objects
export type FormSchema<T = unknown> = {
  [K in keyof T]: T[K] extends object ? FormSchema<T[K]> : T[K];
} & { [key: string]: unknown };

// Props for the DynamicForm component
export interface DynamicFormProps {
  fields: FieldSchema[];
  formDefaultValue: FormSchema;
  onSubmit: (data: FormSchema) => void;
  fetchAutocompleteOptions: (data: string, fieldId: string) => Promise<SelectOption[]>;
  formViewMode: boolean;
}
