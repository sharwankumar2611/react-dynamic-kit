// "use client";

import React, { FC,useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import {
  Box,
  Backdrop,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Typography
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import SaveIcon from '@mui/icons-material/Save';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import { FieldSchema, DynamicFormProps } from './formType';
import InputField from './compoenents/textField';
import MultiSelectField from './compoenents/multiSelectField';
import RadioField from './compoenents/radioField';
import DateField from './compoenents/dateField';
import AutoCompleteField from './compoenents/autoCompleteField';
import ArrayFieldForm from './arrayFieldForm';
import SelectField from './compoenents/selectField';

const DynamicForm: FC<DynamicFormProps> = ({ fields, formDefaultValue, onSubmit, formViewMode, fetchAutocompleteOptions }) => {
  const [viewMode] = useState(formViewMode ?? false);
  const [open, setOpen] = useState(false);

  const methods = useForm({ defaultValues: formDefaultValue });
  const { handleSubmit, reset } = methods;

  const actions = [
    { icon: <ClearAllIcon />, name: 'Clear', handler: () => reset() },
    { icon: <SaveIcon />, name: 'Save', handler: handleSubmit(onSubmit) },
  ];

  const groupedFields = fields.reduce<Record<string, FieldSchema[]>>((acc, field) => {
    const group = field.groupName || 'Ungrouped';
    acc[group] = acc[group] || [];
    acc[group].push(field);
    return acc;
  }, {});

  const renderField = (formfield: FieldSchema, fieldName: string) => {
    const commonProps = { formfield, readOnly: viewMode, fieldName };
    const FieldComponent = {
      textField: <InputField {...commonProps} />,
      selectField: <SelectField {...commonProps} />,
      multiSelectField: <MultiSelectField {...commonProps} />,
      radioField: <RadioField {...commonProps} />,
      dateField: <DateField {...commonProps} />,
      autoCompleteField: (<AutoCompleteField {...commonProps} getAutocompleteOptions={fetchAutocompleteOptions!} />)
    }[formfield.fieldType];

    return FieldComponent || null;
  };

  return (
    <FormProvider {...methods}>
      <Box component="form" id="dynamicForm" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={{ flexGrow: 1, marginBottom: 4 }}>
          <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}>
            {Object.entries(groupedFields).map(([groupName, groupFields]) => (
              <Grid key={groupName} size={{ xs: 12 }}>
                {groupName !== 'Ungrouped' && (
                  <Typography variant="h5"
                    sx={{
                      marginBottom: 2,
                      paddingLeft: 2,
                      textTransform: 'capitalize',
                    }}
                  >{groupName}</Typography>
                )}
                <Grid sx={{ paddingLeft: 5 }} container spacing={{ xs: 2, md: 3 }}>
                  {groupFields.map((field, index) => {
                    if (field.isMultipleValues && field.nestedFields) {

                      return (
                        <ArrayFieldForm
                          key={index}
                          field={field}
                          renderField={renderField}
                        />
                      );
                    } else if (field.nestedRootValue) {
                      return (
                        <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
                          {renderField(field, `${field.nestedRootValue}.${field.name}`)}
                        </Grid>
                      );
                    } else {
                      return (
                        <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }} >
                          {renderField(field, `${field.name}`)}
                        </Grid>
                      );
                    }
                  })}
                </Grid>
              </Grid>
            ))}
          </Grid>
        </Box>

        {!viewMode && (
          <>
            <Backdrop open={open} />
            <SpeedDial
              ariaLabel="SpeedDial"
              sx={{ position: 'absolute', bottom: 16, right: 16 }}
              icon={<SpeedDialIcon />}
              onClose={() => setOpen(false)}
              onOpen={() => setOpen(true)}
              open={open}
            >
              {actions.map((action) => (
                <SpeedDialAction
                  key={action.name}
                  icon={action.icon}
                  tooltipTitle={action.name}
                  onClick={() => {
                    action.handler();
                    setOpen(false);
                  }}
                />
              ))}
            </SpeedDial>
          </>
        )}
      </Box>
    </FormProvider>
  );
};

export default DynamicForm;
