import { FieldErrors, FieldValues } from "react-hook-form";

/**
 * Retrieves a nested error message from the provided FieldErrors object based on the given path.
 *
 * @param errors - The FieldErrors object from react-hook-form.
 * @param path - A string representing the nested path to the desired error message (e.g., "field1.subField[0].field2").
 * @returns The error message if found, otherwise undefined.
 */
export const getNestedErrorMessage = (
  errors: FieldErrors<FieldValues>,
  path: string
): string | undefined => {
  // Split the path into its individual parts (e.g., "field1.subField[0]" -> ["field1", "subField", "0", "field2"]).
  const pathParts = path.split(/[[\].]+/).filter(Boolean);

  let current: FieldErrors<FieldValues> | undefined = errors;

  // Traverse through the FieldErrors object based on the path parts.
  for (const part of pathParts) {
    if (current && typeof current === "object" && part in current) {
      const next = current[part];

      // If the next object contains nested errors, continue traversing.
      if (typeof next === "object" && next !== null && !("message" in next)) {
        current = next as FieldErrors<FieldValues>;
      } else {
        // If the message exists at the current level, return it.
        return next?.message as string | undefined;
      }
    } else {
      // If any part of the path is invalid, return undefined.
      return undefined;
    }
  }

  // Return undefined if no message was found.
  return undefined;
};
