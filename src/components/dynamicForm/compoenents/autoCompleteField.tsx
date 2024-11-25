import * as React from 'react';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { CircularProgress } from '@mui/material';

import { Controller, useFormContext } from 'react-hook-form';
import { FieldSchema, SelectOption } from '../formType';
import { getNestedErrorMessage } from '../util';

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

interface AutoCompleteFieldProps {
  getAutocompleteOptions: (data: string, fieldId: string) => Promise<SelectOption[]>;
  formfield: FieldSchema;
  readOnly: boolean;
  fieldName: string;
}

const AutoCompleteField: React.FC<AutoCompleteFieldProps> = ({
  formfield,
  readOnly,
  fieldName,
  getAutocompleteOptions,
}) => {
  const [options, setOptions] = React.useState<SelectOption[]>(formfield.options || []);
  const [loading, setLoading] = React.useState(false);

  const { control, formState: { errors } } = useFormContext();

  const errorMessage = getNestedErrorMessage(errors, fieldName);

  const handleSearch = async (_: React.SyntheticEvent, value: string) => {
    if (value) {
      setLoading(true);
      const data = await getAutocompleteOptions(value, formfield.name);
      setLoading(false);
      setOptions(data);
    } else {
      setOptions([]);
    }
  };

  return (
    <Controller
      name={fieldName}
      control={control}
      rules={{
        required: 'At least one name must be selected',
        validate: {
          customValidation: (value) =>
            value?.length >= 1 || 'You must select at least one name',
          maxSelectionsValidation: (value) => {
            if (
              formfield.validation?.maxSelections &&
              value?.length > formfield.validation.maxSelections
            ) {
              return `You can select a maximum of ${formfield.validation.maxSelections} options`;
            }
            return true;
          },
        },
      }}
      render={({ field: controllerField }) => {
        const filteredOptions = options.filter(
          (option) => !controllerField.value?.some((selected: { value: string; }) => selected.value === option.value)
        );

        return (
          <Autocomplete
            multiple
            options={options}
            disableCloseOnSelect
            readOnly={readOnly}
            getOptionLabel={(option) => option.label || option.value}
            loading={loading}
            onInputChange={handleSearch}
            onChange={(_, value) => controllerField.onChange(value)}
            value={controllerField.value || []}
            limitTags={readOnly ? 999 : 2}
            defaultValue={[]}
            sx={{
              width: '100%',
              maxWidth: 500,
              '@media (max-width:600px)': {
                width: '100%',
              },
              '@media (min-width:599px) and (max-width:900px)': {
                width: '100%',
              },
            }}
            renderOption={(props, option, { selected }) => {
              const { key, ...optionProps } = props;
              return (
                <li key={key} {...optionProps}>
                  <Checkbox
                    icon={icon}
                    checkedIcon={checkedIcon}
                    style={{ marginRight: 8 }}
                    checked={selected}
                  />
                  {option.label || option.value}
                </li>
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={formfield.label}
                placeholder={formfield.label}
                error={!!errorMessage}
                helperText={errorMessage}
                slotProps={{
                  input: {
                    ...params.InputProps,
                    endAdornment: (
                      <React.Fragment>
                        {loading ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </React.Fragment>
                    ),
                  },
                }}
              />
            )}
          />
        );
      }}
    />
  );
};

export default AutoCompleteField;
