import React from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { ArrayFieldFormProps, FieldSchema } from './formType';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';

const ArrayFieldForm: React.FC<ArrayFieldFormProps> = ({ field, renderField }) => {
  const { control } = useFormContext();

  const { fields: arrayFields, append, remove } = useFieldArray({
    control,
    name: field.name,
  });

  const handleAddField = () => {
    if (field.nestedFieldsLimit && arrayFields.length >= field.nestedFieldsLimit) {
      alert(`You can only add up to ${field.nestedFieldsLimit} entries.`);
      return;
    }
    append({});
  };

  return (
    <Grid
      container
      spacing={{ xs: 2, md: 3 }}
      sx={{
        border: '1px dashed #ccc',
        borderRadius: '8px',
        padding: 2,
      }}
    >
      {arrayFields.map((item, index) => (
        <Grid
          key={index}
          container
          spacing={{ xs: 2, md: 3 }}
          sx={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: 2,
            marginBottom: 4,
            position: 'relative',
            '&:before': {
              content: `" ${field.label || ''} ${index + 1} "`,
              position: 'absolute',
              top: '-12px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#fff',
              padding: '0 8px',
              color: '#666',
              fontWeight: 'bold',
            },
          }}
        >
          {field.nestedFields?.map((nested: FieldSchema, nestedIndex: number) => (
            <Grid key={nestedIndex} size={{ xs: 12, sm: 4, md: 4 }}>
              {renderField(
                { ...nested, name: `${field.name}[${index}].${nested.name}` },
                `${field.name}[${index}].${nested.name}`
              )}
            </Grid>
          ))}
          <Button
            onClick={() => remove(index)}
            color="primary"
            variant="outlined"
        
            sx={{ width: 120, height: 40 }}
            startIcon={<DeleteIcon />}
          >
            Delete
          </Button>
        </Grid>
      ))}

      <Button
        onClick={handleAddField}
        color="primary"
        variant="outlined"
        startIcon={<SaveIcon />}
      >
        Add
      </Button>
    </Grid>
  );
};

export default ArrayFieldForm;
